import { BASES_SAP } from "@/utils/constants";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const { pedido, base } = await req.json();
    const env = process.env;

    const seqCode = base === BASES_SAP.producao ? 73 : 68;

    const json = {
        DocDueDate: pedido.DocDueDate,
        BPL_IDAssignedToInvoice: pedido.BPL_IDAssignedToInvoice,
        DocumentLines: [],
        SequenceCode: seqCode,
    }

    for (const documentLine of pedido.DocumentLines) {
        json.DocumentLines.push({
            BaseType: 17,
            BaseLine: documentLine.LineNum,
            BaseEntry: pedido.DocEntry,
            Quantity: documentLine.Quantity,
            Usage: documentLine.Usage
        });
    }

    const response = await fetch(`${env.URL_BASE}/Invoices`, {
        method: 'post',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(json)
    });
    const retorno = await response.json();

    return NextResponse.json(retorno);
}