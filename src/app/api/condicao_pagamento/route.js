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


    const avista = lista.find(item => item.PaymentTermsGroupName == 'À vista');
    lista = [avista]

    return lista;
}

export async function GET() {
    const retorno = await alimentarLista([], 'PaymentTermsTypes?$select=PaymentTermsGroupName,GroupNumber');
    return NextResponse.json(retorno);
}