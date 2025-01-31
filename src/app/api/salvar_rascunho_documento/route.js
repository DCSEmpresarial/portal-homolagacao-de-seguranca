import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const body = await req.json();
    const env = process.env;

    const responseLogin = await fetch(`${env.URL_BASE}/Login`, {
        method: 'post',
        body: JSON.stringify({
            UserName: env.USUARIO_MANAGER,
            Password: env.SENHA_MANAGER,
            CompanyDB: body.base
        })
    });
    const retornoLogin = await responseLogin.json();
    const SessionId = retornoLogin.SessionId;

    const docDueDate = new Date().toJSON().split("T")[0];

    const json = {
        Document: {
            DocDueDate: docDueDate,
            DocEntry: String(body.rascunho.DocEntry)
        }
    }

    const responseSalvarRascunhoDocumento = await fetch(`${env.URL_BASE}/DraftsService_SaveDraftToDocument`, {
        method: 'post',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(json)
    });

    if (responseSalvarRascunhoDocumento.status >= 200 && responseSalvarRascunhoDocumento.status < 300) {
        return NextResponse.json({});
    }

    const retornoSalvarRascunhoDocumento = await responseSalvarRascunhoDocumento.json();
    return NextResponse.json(retornoSalvarRascunhoDocumento);
}