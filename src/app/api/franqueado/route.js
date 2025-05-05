import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET() {
    const headersList = headers()
    const usuario_ativa = headersList.get("Usuario");
    const senha = process.env.USUARIO_PASSWORD
    const usuario = process.env.USUARIO_LOGIN
    const base = process.env.COMPANY_FAST
    const env = process.env;

    const sessao = await fetch(`${env.URL_BASE}/Login`, {
        method: "POST",
        body:
            JSON.stringify({

                CompanyDB: base,
                Password: senha,
                UserName: usuario
            }),
        cache: 'no-store'
    })

    const id_sessao = await sessao.json()

    const franqueado = await fetch(`https://sl01-dcs.datacore.com.br:24131/b1s/v1/Users?$select=UserCode,U_Franqueado,U_ID_PN&$filter=UserCode eq '${usuario_ativa}'`, {
        method: "GET",
        headers: { "Cookie": `B1SESSION=${id_sessao.SessionId}; ROUTEID` },
        cache: 'no-store'
    })

    const retorno = await franqueado.json();

    const franqueadoV = retorno.value

    return NextResponse.json(retorno);
}
