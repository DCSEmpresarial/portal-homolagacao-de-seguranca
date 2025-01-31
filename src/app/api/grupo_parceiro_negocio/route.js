import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const env = process.env;

    const response = await fetch(`${env.URL_BASE}/BusinessPartnerGroups?$filter=Type eq 'C'`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
    });
    const retorno = await response.json();

    return NextResponse.json(retorno);
}