import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { json } from "stream/consumers";

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const body = await req.json();
    const env = process.env;
    const responseOrcamento = await fetch(`${env.URL_BASE}/Quotations(${body.DocEntry})/Cancel`, {
        method: 'POST',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
    });
    const retornoOrcamento = await responseOrcamento.json();
    if (retornoOrcamento?.error) {
        return NextResponse.json(retornoOrcamento);
    }
    return NextResponse.json({ message: 'Orçamento cancelado com sucesso!' });
}