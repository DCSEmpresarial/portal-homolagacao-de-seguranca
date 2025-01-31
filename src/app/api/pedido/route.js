import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const reqUrl = new URL(req.url);
    const docEntry = reqUrl.searchParams.get('DocNum');
    const cardCode = reqUrl.searchParams.get('CardCode');
    const cardName = reqUrl.searchParams.get('CardName');
    const env = process.env;

    const response = await fetch(`${env.URL_BASE}/Orders?$filter=contains(DocNum, '${docEntry}') and contains(CardCode,'${cardCode}') and contains(CardName, '${cardName}')&$orderby=DocDate desc`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: "no-store"
    });
    const retorno = await response.json();

    return NextResponse.json(retorno);
}

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const body = await req.json();
    const env = process.env;

    const formErros = {}

    if (!body.U_Loja) formErros.U_Loja = 'Loja obrigatória';
    if (!body.BPL_IDAssignedToInvoice) formErros.BPL_IDAssignedToInvoice = 'BPL_IDAssignedToInvoice obrigatório';
    if (!body.CardCode) formErros.CardCode = 'CardCode obrigatório';
    if (!body.PaymentGroupCode) formErros.PaymentGroupCode = 'PaymentGroupCode obrigatório';
    if (!body.PaymentMethod) formErros.PaymentMethod = 'PaymentMethod obrigatório';
    if (!body.SalesPersonCode) formErros.SalesPersonCode = 'SalesPersonCode obrigatório';
    if (!body.U_KITCARGA) formErros.U_KITCARGA = 'U_KITCARGA obrigatório';
    if (!body.U_PREVENDA) formErros.U_PREVENDA = 'U_PREVENDA obrigatório';

    const temErro = Object.keys(formErros).length >= 1

    if (temErro) return NextResponse.json({ formErros });

    const vendaEntregaFutura = body.DocumentLines[0].Usage === 20;

    if (!vendaEntregaFutura) {
        for (const documentLine of body.DocumentLines) {
            const response = await fetch(`${env.URL_BASE}/Items('${documentLine.ItemCode}')`, {
                headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            })
            const retorno = await response.json();

            for (const itemDeposito of retorno.ItemWarehouseInfoCollection) {
                if (itemDeposito.WarehouseCode === body.DocumentLines[0].WarehouseCode) {
                    if (documentLine.Quantity > itemDeposito.InStock) {
                        return NextResponse.json({ error: { message: { value: `Item ${documentLine.ItemDescription} sem quantidade no estoque!` } } })
                    }
                }
            }
        }
    }

    if (!body.DocNum) {
        body.DocDueDate = new Date().toJSON();
        body.SequenceCode = 68;

        const responseOrcamento = await fetch(`${env.URL_BASE}/Orders`, {
            method: 'post',
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            body: JSON.stringify(body)
        });
        const retornoOrcamento = await responseOrcamento.json();
        return NextResponse.json(retornoOrcamento);
    }

    for(const documentLine of body.DocumentLines) {
        delete documentLine.U_B1SYS_RevenueInd2;
    }

    const responseOrcamento = await fetch(`${env.URL_BASE}/Orders(${body.DocEntry})`, {
        method: 'put',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(body)
    });

    if(responseOrcamento.status >= 200 && responseOrcamento.status < 300) {
        const res = await fetch(`${env.URL_BASE}/Quotations(${body.DocEntry})`, {
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
        });
        const retorno = await res.json();
        return NextResponse.json(retorno);
    }
    
    const retornoOrcamento = await responseOrcamento.json();
    return NextResponse.json(retornoOrcamento);
}