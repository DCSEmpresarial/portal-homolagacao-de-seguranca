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

export async function GET(req) {
    const reqUrl = new URL(req.url);
    let businessPlaceId = reqUrl.searchParams.get('business_place_id');
    
    if(businessPlaceId.length < 2){
        businessPlaceId = `0${businessPlaceId}`
    }

    const retorno = await alimentarLista([], `Warehouses?$select=WarehouseCode,WarehouseName,U_FRANQUEADO&$filter=WarehouseCode eq '${businessPlaceId}'`);
    return NextResponse.json(retorno);
}