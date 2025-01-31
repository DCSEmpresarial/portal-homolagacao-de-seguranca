import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const reqUrl = new URL(req.url);
    const docEntry = reqUrl.searchParams.get('DocNum');
    const cardCode = reqUrl.searchParams.get('CardCode');
    const cardName = reqUrl.searchParams.get('CardName');
    const BPLID = reqUrl.searchParams.get('BPLID');
    const docDateInicial = reqUrl.searchParams.get('DocDateInicial');
    const docDateFinal = reqUrl.searchParams.get('DocDateFinal');
    const lojaNome = reqUrl.searchParams.get('Loja');
    const env = process.env;

    let filter = `U_LINK_DOC_FISCAL ne null`;

    if (docEntry) filter += ` and contains(DocNum, '${docEntry}')`;
    if (cardCode) filter += ` and contains(CardCode, '${cardCode}')`;
    if (cardName) filter += ` and contains(CardName, '${cardName}')`;
    if (BPLID) filter += ` and BPL_IDAssignedToInvoice eq ${BPLID}`;
    if (lojaNome) filter += ` and contains(U_Loja, '${lojaNome}')`;
    if (docDateInicial && docDateFinal) filter += ` and DocDate gt ${docDateInicial.split('T')[0] + 'T00:00:00Z'} and DocDate lt ${docDateFinal.split('T')[0] + 'T00:00:00Z'}`;

    const response = await fetch(`${env.URL_BASE}/Invoices?$filter=${filter}&$orderby=DocDate desc`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: "no-store"
    });
    const retorno = await response.json();

    return NextResponse.json(retorno);
}