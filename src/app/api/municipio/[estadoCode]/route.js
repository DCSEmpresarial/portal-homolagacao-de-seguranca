import { headers } from "next/headers";
import { NextResponse } from "next/server";

async function alimentarLista(lista, url) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const env = process.env;

    const response = await fetch(`${env.URL_BASE}/${url}`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    });
    const retorno = await response.json();

    if (retorno?.error) {
        return retorno;
    }

    lista = [...lista, ...retorno.value];

    if (retorno['odata.nextLink']) {
        return await alimentarLista(lista, retorno['odata.nextLink'])
    }

    return lista;
}

export async function GET(req, {params}) {
    const estadoCode = params.estadoCode;

    const retorno = await alimentarLista([], `SQLQueries('Municipio')/List?p_uf='${estadoCode}'`);
    return NextResponse.json(retorno);
}