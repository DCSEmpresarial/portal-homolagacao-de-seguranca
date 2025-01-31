import { BASES_SAP, URL_BASES } from "@/utils/constants";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const headersList = headers();
    const {base, nf} = await req.json();
    const SessionId = headersList.get("SessionId");

    const CODIGO_COFINS = 21;
    const CODIGO_FCP = 32;
    const CODIGO_ICMS = 10;
    const CODIGO_PIS = 19;

    const [data, hora] = new Date().toLocaleString('pt-br', { timezone: 'Brazil/brt' }).split(', ');
    const dataEmissao = `${data.split('/').reverse().join('-')}T${hora}-03:00`;

    const json = {
        cnpj_emitente: "40595111000102",
        data_emissao: dataEmissao,
        modalidade_frete: "9",
        local_destino: "1",
        presenca_comprador: "1",
        natureza_operacao: "VENDA AO CONSUMIDOR",
        items: [],
        formas_pagamento: [
            {
                forma_pagamento: "03",
                // valor_pagamento: "1920.00",
                nome_credenciadora: "Cielo",
                bandeira_operadora: "02",
                numero_autorizacao: "R07242"
            }
        ]
    }

    let totalNota = 0;
    let totalDescontoNota = 0;

    for (let i = 0; i < nf.DocumentLines.length; i++) {
        const dl = nf.DocumentLines[i];

        const totalItem = dl.UnitPrice * dl.Quantity;
        const totalDescontoItem = totalItem * (dl.DiscountPercent / 100);
        const totalItemComDesconto = totalItem - totalDescontoItem;
        totalNota += totalItem;
        totalDescontoNota += totalDescontoItem;

        let aliquotaPis = 0;
        let aliquotaCofins = 0;
        let aliquotaIcms = 0;
        let aliquotaFcp = 0;

        let valorPis = 0;
        let valorCofins = 0;
        let valorIcms = 0;
        let valorFcp = 0;

        for(let j = 0; j < dl.LineTaxJurisdictions.length; j++) {
            const taxa = dl.LineTaxJurisdictions[j];

            if(taxa.JurisdictionType === CODIGO_COFINS) {
                 valorCofins = taxa.TaxAmount;
                 aliquotaCofins = taxa.TaxRate;
            }

            if(taxa.JurisdictionType === CODIGO_PIS) {
                 valorPis = taxa.TaxAmount;
                 aliquotaPis = taxa.TaxRate;
            }

            if(taxa.JurisdictionType === CODIGO_ICMS) {
                 valorIcms = taxa.TaxAmount;
                 aliquotaIcms = taxa.TaxRate;
            }

            if(taxa.JurisdictionType === CODIGO_FCP) {
                 valorFcp = taxa.TaxAmount;
                 aliquotaFcp = taxa.TaxRate;
            }
        }

        json.items.push(
            {
                numero_item: dl.LineNum + 1,
                codigo_ncm: "62044200",
                quantidade_comercial: dl.Quantity,
                quantidade_tributavel: dl.Quantity,
                cfop: "5102",
                valor_unitario_tributavel: Number(dl.UnitPrice).toFixed(4),
                valor_unitario_comercial: Number(dl.UnitPrice).toFixed(4),
                valor_desconto: Number(totalDescontoItem).toFixed(4),
                descricao: dl.ItemDescription,
                codigo_produto: dl.ItemCode,
                icms_origem: "0",
                icms_situacao_tributaria: "00",
                icms_modalidade_base_calculo: "0",
                icms_base_calculo: Number(totalItemComDesconto).toFixed(4),
                icms_aliquota: Number(aliquotaIcms).toFixed(4),
                icms_valor: Number(valorIcms).toFixed(4),
                pis_base_calculo: Number(totalItemComDesconto).toFixed(4),
                pis_situacao_tributaria: "01",
                pis_aliquota_porcentual: Number(aliquotaPis).toFixed(4),
                pis_valor: valorPis,
                cofins_base_calculo: Number(totalItemComDesconto).toFixed(4),
                cofins_situacao_tributaria: "01",
                cofins_aliquota_porcentual: Number(aliquotaCofins).toFixed(4),
                cofins_valor: Number(valorCofins).toFixed(4),
                unidade_comercial: "un",
                unidade_tributavel: "un",
                valor_total_tributos: Number(totalItemComDesconto).toFixed(4),
                fcp_base_calculo: Number(totalItemComDesconto).toFixed(4),
                fcp_valor: Number(valorFcp).toFixed(4),
                fcp_percentual: Number(aliquotaFcp).toFixed(4)
            });
    }

    const valorPagamento = totalNota - totalDescontoNota;

    json.formas_pagamento[0].valor_pagamento = Number(valorPagamento).toFixed(4);

    let token;
    let endpoint;
    
    if(base === BASES_SAP.producao) {
        token = process.env.TOKEN_FOCUSNFE_PRODUCAO;
        endpoint = URL_BASES.API_FOCUS_NFE;
    } else if(base === BASES_SAP.homologacao) {   
        token = process.env.TOKEN_FOCUSNFE_HOMOLOGACAO;
        endpoint = URL_BASES.HOMOLOGACAO_FOCUS_NFE;
    }

    let res, retorno;

    res = await fetch(`${endpoint}/v2/nfce?ref=${nf.SequenceSerial}`, {
        headers: {
            'Authorization': 'Basic ' + Buffer.from(token).toString('base64')
        },
        method: 'post',
        body: JSON.stringify(json)
    });

    retorno = await res.json();

    nf.U_LINK_DOC_FISCAL = `${URL_BASES.API_FOCUS_NFE}${retorno.caminho_danfe}`;

    for(const documentLine of nf.DocumentLines) {
        delete documentLine.U_B1SYS_RevenueInd2;
    }

    await fetch(`${process.env.URL_BASE}/Invoices(${nf.DocEntry})`, {
        method: 'put',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(nf)
    });

    return NextResponse.json({
        dados: retorno
    });
}