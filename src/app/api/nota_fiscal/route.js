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

    const response = await fetch(`${env.URL_BASE}/Invoices?$filter=contains(DocNum, '${docEntry}') and contains(CardCode,'${cardCode}') and contains(CardName, '${cardName}')&$orderby=DocDate desc`, {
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

    if (!body.BPL_IDAssignedToInvoice) formErros.BPL_IDAssignedToInvoice = 'BPL_IDAssignedToInvoice obrigatório';
    if (!body.CardCode) formErros.CardCode = 'CardCode obrigatório';
    if (!body.PaymentGroupCode) formErros.PaymentGroupCode = 'PaymentGroupCode obrigatório';
    if (!body.PaymentMethod) formErros.PaymentMethod = 'PaymentMethod obrigatório';
    if (!body.SalesPersonCode) formErros.SalesPersonCode = 'SalesPersonCode obrigatório';
    if (!body.U_KITCARGA) formErros.U_KITCARGA = 'U_KITCARGA obrigatório';

    const temErro = Object.keys(formErros).length >= 1

    if (temErro) return NextResponse.json({ formErros });

    if (!body.DocNum) {
        const responseOrcamento = await fetch(`${env.URL_BASE}/Invoices`, {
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

    const responseOrcamento = await fetch(`${env.URL_BASE}/Invoices(${body.DocEntry})`, {
        method: 'put',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(body)
    });

    if(responseOrcamento.status >= 200 && responseOrcamento.status < 300) {
        return NextResponse.json({});
    }
    
    const retornoOrcamento = await responseOrcamento.json();
    return NextResponse.json(retornoOrcamento);
}