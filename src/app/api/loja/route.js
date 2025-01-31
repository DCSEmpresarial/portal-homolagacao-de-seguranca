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

    const franquia = lista.find(item => item.Name === 'FRANQUIA');
    lista = [franquia]

    return lista;
}

export async function GET() {
    const retorno = await alimentarLista([], `SQLQueries('Lojas')/List`);
    return NextResponse.json(retorno);
}