import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function GET(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const reqUrl = new URL(req.url);
    const docNum = reqUrl.searchParams.get('DocNum');
    const docEntry = reqUrl.searchParams.get('DocEntry');
    const cardCode = reqUrl.searchParams.get('CardCode');
    const cardName = reqUrl.searchParams.get('CardName');
    const env = process.env;
    
    const response = await fetch(`${env.URL_BASE}/Quotations?$filter=contains(DocNum, '${docNum}') and contains(CardCode,'${cardCode}') and contains(DocEntry, '${docEntry}')&$orderby=DocDate desc`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: "no-store"
    });
    const retorno = await response.json();
    console.log(`${env.URL_BASE}/Quotations?$filter=contains(DocNum, '${docNum}') and contains(CardCode,'${cardCode}') and contains(DocEntry, '${docEntry}')&$orderby=DocDate desc`);
    return NextResponse.json(retorno);
}

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const body = await req.json();
    const env = process.env;

    const formErros = {}

    if (!body.U_Loja) formErros.U_Loja = 'Loja obrigatória';
    if (!body.BPL_IDAssignedToInvoice) formErros.BPL_IDAssignedToInvoice = 'BPL_IDAssignedToInvoice obrigatório';
    if (!body.CardCode) formErros.CardCode = 'CardCode obrigatório';
    if (!body.PaymentGroupCode) formErros.PaymentGroupCode = 'PaymentGroupCode obrigatório';
    if (!body.PaymentMethod) formErros.PaymentMethod = 'PaymentMethod obrigatório';
    if (!body.SalesPersonCode) formErros.SalesPersonCode = 'SalesPersonCode obrigatório';
    if (!body.U_KITCARGA) formErros.U_KITCARGA = 'U_KITCARGA obrigatório';
    if (!body.U_PREVENDA) formErros.U_PREVENDA = 'U_PREVENDA obrigatório';

    const temErro = Object.keys(formErros).length >= 1

    if (temErro) return NextResponse.json({ formErros });

    for (const documentLine of body.DocumentLines) {
        delete documentLine.U_B1SYS_RevenueInd2;
    }

    if (!body.DocNum) {
        const responseOrcamento = await fetch(`${env.URL_BASE}/Quotations`, {
            method: 'post',
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            body: JSON.stringify(body)
        });
        const retornoOrcamento = await responseOrcamento.json();

        delete retornoOrcamento['odata.metadata'];

        const response = await fetch(`${env.PIPERUN_API_URL}/auth`, {
            headers: {
                'Content-Type': 'application/json'
            },
            method: 'POST',
            body: JSON.stringify({
                email: env.PIPERUN_USER_EMAIL,
                password: env.PIPERUN_USER_PASSWORD
            })
        })
        const data = await response.json()
        const piperunToken = data.data.me.token

        let valorTotal = 0

        for (let i = 0; i < body.DocumentLines.length; i++) {
            valorTotal += body.DocumentLines[i].LineTotal
        }

        const dealPayload = {
            pipeline_id: env.PIPELINE_INTEGRACAO_TESTE,
            stage_id: env.STAGE_DISTRIBUICAO_OPORTUNIDADES_ID,
            title: `Orçamento ${retornoOrcamento.DocNum}`,
            value: valorTotal
        }

        const res = await fetch(`${env.PIPERUN_API_URL}/deals`, {
            method: 'POST',
            body: JSON.stringify(dealPayload),
            headers: {
                'Content-Type': 'application/json',
                'token': piperunToken
            }
        })

        return NextResponse.json(retornoOrcamento);
    }

    const responseOrcamento = await fetch(`${env.URL_BASE}/Quotations(${body.DocEntry})`, {
        method: 'put',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(body)
    });

    if (responseOrcamento.status >= 200 && responseOrcamento.status < 300) {
        const res = await fetch(`${env.URL_BASE}/Quotations(${body.DocEntry})`, {
            headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` }
        });
        const retorno = await res.json();
        return NextResponse.json(retorno);
    }

    const retornoOrcamento = await responseOrcamento.json();
    return NextResponse.json(retornoOrcamento);
}