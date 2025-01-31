import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const body = await req.json();
    const env = process.env;

    const response = await fetch(`${env.URL_BASE}/Orders(${body.DocEntry})/Cancel`, {
        method: 'post',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
    });

    if(response.status >= 200 && response.status < 300) {
        return NextResponse.json({});
    }

    const retorno = await response.json();

    return NextResponse.json(retorno);
}