import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const env = process.env;

    const listaAprovacao = [];

    const responseA = await fetch(`${env.URL_BASE}/SQLQueries('APROVACAO')/List`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    });
    const retornoA = await responseA.json();

    const responseB = await fetch(`${env.URL_BASE}/${retornoA['odata.nextLink']}`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    });
    const retornoB = await responseB.json();

    listaAprovacao.push(...retornoA.value, ...retornoB.value);

    return NextResponse.json(listaAprovacao);
}