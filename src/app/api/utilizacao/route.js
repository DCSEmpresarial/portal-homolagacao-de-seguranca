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


    const vendamercadoraiterceiro = lista.find(item => item.ID == 10);
    const lancamentotitulo = lista.find(item => item.ID == 20);

    lista = [vendamercadoraiterceiro, lancamentotitulo]

    return lista;
}

export async function GET() {
    // const retorno = await alimentarLista([], `NotaFiscalUsage?$select=ID,Description&$filter=(startswith(Description, 'Venda') or Description eq 'Lançamento efetuado a título de simples faturamento decorrente de venda para entrega futura') and not contains(Description, 'Venda de mercadoria adquirida ou recebida de terceiros, originada de encomenda para entrega futura')`);
    const retorno = await alimentarLista([], `NotaFiscalUsage?$select=ID,Description`);
    return NextResponse.json(retorno);
}