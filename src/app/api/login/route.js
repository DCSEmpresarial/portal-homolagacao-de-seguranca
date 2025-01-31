process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

import { NextResponse } from "next/server";

export async function POST(req) {
    const body = await req.json();
    const env = process.env;

    const formErro = {};

    if (!body.usuario) formErro.usuario = "Usuário inválido";
    if (!body.senha) formErro.senha = "Senha inválida";

    const temErro = Object.keys(formErro).length > 0;

    if (temErro) return NextResponse.json({ formErro });
    const response = await fetch(`${env.URL_BASE}/Login`, {
        method: 'post',
        body: JSON.stringify({
            UserName: body.usuario,
            Password: body.senha,
            CompanyDB: body.base
        })
    });
    const retorno = await response.json();
    if (retorno?.error) return NextResponse.json(retorno)

    return NextResponse.json(retorno);
}