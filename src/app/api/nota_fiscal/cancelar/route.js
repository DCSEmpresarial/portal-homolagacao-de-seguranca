import { BASES_SAP, URL_BASES } from "@/utils/constants"
import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { base, notaFiscal, justificativa } = await req.json()
    const headersList = headers();
    const SessionId = headersList.get("SessionId");

    let token;
    let endpoint;

    if (base === BASES_SAP.producao) {
        token = process.env.TOKEN_FOCUSNFE_PRODUCAO;
        endpoint = URL_BASES.API_FOCUS_NFE;
    } else if (base === BASES_SAP.homologacao) {
        token = process.env.TOKEN_FOCUSNFE_HOMOLOGACAO;
        endpoint = URL_BASES.HOMOLOGACAO_FOCUS_NFE;
    }

    let res, retorno;

    res = await fetch(`${endpoint}/v2/nfce/${notaFiscal.SequenceSerial}`, {
        headers: {
            'Authorization': 'Basic ' + Buffer.from(token).toString('base64')
        },
        method: 'DELETE',
        body: JSON.stringify({ justificativa })
    });

    retorno = await res.json();

    if (retorno.status === 'cancelado') {
        delete notaFiscal.U_LINK_DOC_FISCAL
    
        for(const documentLine of notaFiscal.DocumentLines) {
            delete documentLine.U_B1SYS_RevenueInd2;
        }
    
        fetch(`${process.env.URL_BASE}/Invoices(${notaFiscal.DocEntry})`, {
            method: 'put',
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            body: JSON.stringify(notaFiscal)
        })
    }

    return NextResponse.json(retorno)
}