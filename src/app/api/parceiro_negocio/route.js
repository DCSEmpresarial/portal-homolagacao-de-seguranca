import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { validarCPFCNPJ } from "@/utils/validacao";
import { error } from "console";

export async function GET(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const reqUrl = new URL(req.url);
    const U_ID_PN = reqUrl.searchParams.get("U_ID_PN")
    const env = process.env;
    //contains(CardCode,'${cardCode}') and contains(CardName,'${cardName}') and contains(Password,'${password}') and 
    const response = await fetch(`${env.URL_BASE}/BusinessPartners?$select=CardCode,CardName,CardForeignName,GroupCode,Password,Phone2,Phone1,Cellular,EmailAddress,Series,U_Royalty,U_FPP,BPAddresses,U_VALIDADO,U_PREVENDA&$filter=contains(CardCode,'${U_ID_PN}') and Frozen eq 'tNO' and CardType ne 'S'`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    }); 
    const retorno = await response.json();
    if (retorno.value.length == 0) {
        return NextResponse.json({ error: { message: 'Registro não encontrado' }});
    }

    return NextResponse.json(retorno);

}

export async function POST(req) {
    const body = await req.json();
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const env = process.env;

    const formErros = {};

    if (!body.CardName) formErros.CardName = 'Nome obrigatório';
    if (!body.CardForeignName) formErros.CardForeignName = 'Nome Fantasia obrigatório';
    if (!body.GroupCode) formErros.GroupCode = 'Grupo obrigatório';
    if (!body.Password) {
        formErros.Password = 'CPF / CNPJ obrigatório';
    } else if (!validarCPFCNPJ(body.Password)) {
        formErros.Password = 'CPF / CNPJ inválido';
    }
    if (!body.Phone2) formErros.Phone2 = 'DDD obrigatório';
    if (!body.Phone1) formErros.Phone1 = 'Telefone obrigatório';
    if (!body.Cellular) formErros.Cellular = 'Celular obrigatório';
    if (!body.EmailAddress) formErros.EmailAddress = 'Email obrigatório';
    if (!body.Series) formErros.Series = 'Series obrigatório';
    if (!body.U_PREVENDA) formErros.U_PREVENDA = 'Prevenda obrigatório';

    for (const endereco of body.BPAddresses) {
        const formErrosEndereco = {};

        if (!endereco.ZipCode) formErrosEndereco.ZipCode = 'CEP obrigatório';
        if (!endereco.Street) formErrosEndereco.Street = 'Logradouro obrigatório';
        if (!endereco.Block) formErrosEndereco.Block = 'Bairro obrigatório';
        if (!endereco.Country) formErrosEndereco.Country = 'País obrigatório';
        if (!endereco.State) formErrosEndereco.State = 'Estado obrigatório';
        if (!endereco.County) formErrosEndereco.County = 'Município obrigatório';
        if (!endereco.TypeOfAddress) formErrosEndereco.TypeOfAddress = 'Tipo de logradouro obrigatório';
        if (!endereco.StreetNo) formErrosEndereco.StreetNo = 'Número obrigatório';

        const temErro = Object.keys(formErrosEndereco).length >= 1;

        if (temErro) {
            if (!formErros.BPAddresses) {
                formErros.BPAddresses = [];
            }

            formErrosEndereco.AddressName = endereco.AddressName;

            formErros.BPAddresses.push(formErrosEndereco);
        }
    }

    const temErro = Object.keys(formErros).length >= 1

    if (temErro) return NextResponse.json({ formErros });

    const response = await fetch(`${process.env.URL_BASE}/BusinessPartners?$filter=Password eq '${body.Password}'`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
    });
    const retorno = await response.json();

    if(retorno.value.length > 0) {
        return NextResponse.json({
            error: {
                message: {
                    value: 'Parceiro de Negócios já cadastrado com este CNPJ!'
                }
            }
        });
    }

    if (!body.CardCode) {
        const idFiscal = {
            // TaxId1: "1234567",
            // TaxId3: "3313-9/01"
        }

        if (body.Password.length === 14) idFiscal.TaxId4 = body.Password;
        if (body.Password.length === 18) idFiscal.TaxId0 = body.Password;

        body.BPFiscalTaxIDCollection = [];
        body.BPFiscalTaxIDCollection.push({ Address: 'COBRANÇA', ...idFiscal });
        body.BPFiscalTaxIDCollection.push({ Address: 'ENTREGA', ...idFiscal });
        body.BPFiscalTaxIDCollection.push({ ...idFiscal });

        const responseFormaPagamento = await fetch(`${env.URL_BASE}/WizardPaymentMethods?$select=PaymentMethodCode&$filter=Type eq 'boptIncoming'`, {
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            cache: 'no-store'
        });
        const retornoFormaPagamento = await responseFormaPagamento.json();
        const listaFormaPagamento = retornoFormaPagamento.value;

        body.BPPaymentMethods = [];

        for (const formaPagamento of listaFormaPagamento) {
            body.BPPaymentMethods.push(formaPagamento);
        }

        const responseSalvarParceiroNegocios = await fetch(`${env.URL_BASE}/BusinessPartners`, {
            method: 'post',
            body: JSON.stringify(body),
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
        });
        const retornoSalvarParceiroNegocios = await responseSalvarParceiroNegocios.json();

        const responseParceiroNegocios = await fetch(`${env.URL_BASE}/BusinessPartners?$select=CardCode,CardName,CardForeignName,GroupCode,Password,Phone2,Phone1,Cellular,EmailAddress,Series,U_Royalty,U_FPP,BPAddresses&$filter=contains(CardCode,'${retornoSalvarParceiroNegocios.CardCode}')`, {
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            cache: 'no-store'
        });
        const retornoParceiroNegocios = await responseParceiroNegocios.json();
        return NextResponse.json(retornoParceiroNegocios.value[0]);
    }
    
    
    const responseParceiroNegocio = await fetch(`${env.URL_BASE}/BusinessPartners('${body.CardCode}')`, {
        method: 'patch',
        body: JSON.stringify(body),
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
    });

    if(responseParceiroNegocio.status >= 200 && responseParceiroNegocio.status < 300) {
        return NextResponse.json(body);
    }

    const retornoParceiroNegocio = await responseParceiroNegocio.json();

    return NextResponse.json(retornoParceiroNegocio);
}