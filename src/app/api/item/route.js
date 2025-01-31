import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const reqUrl = new URL(req.url);
    const itemCode = reqUrl.searchParams.get("ItemCode");
    const itemName = reqUrl.searchParams.get("ItemName");
    const env = process.env;

    const response = await fetch(`${env.URL_BASE}/Items?$select=ItemCode,ItemName,ItemPrices,ItemWarehouseInfoCollection,U_ITEM_FRANQUEADO&$filter=contains(ItemCode,'${itemCode}') and contains(ItemName,'${itemName}') and contains(U_ITEM_FRANQUEADO,'S')`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    });
    const retorno = await response.json();

    return NextResponse.json(retorno);
}
