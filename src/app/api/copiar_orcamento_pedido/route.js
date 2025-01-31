import { headers } from "next/headers";
import { NextResponse } from "next/server";

export async function POST(req) {
    const headersList = headers();
    const SessionId = headersList.get("SessionId");
    const body = await req.json();
    const env = process.env;

    const responseA = await fetch(`${env.URL_BASE}/BusinessPartners('${body.CardCode}')?$select=U_VALIDADO`, {
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        cache: 'no-store'
    });
    const parceiroNegocios = await responseA.json();

    if (parceiroNegocios.U_VALIDADO !== 'S') {
        return NextResponse.json({ error: { message: { value: 'Parceiro de Negócios não validado' } } })
    }

    const vendaEntregaFutura = body.DocumentLines[0].Usage === 20;

    if (!vendaEntregaFutura) {
        for (const documentLine of body.DocumentLines) {
            const response = await fetch(`${env.URL_BASE}/Items('${documentLine.ItemCode}')`, {
                headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
            })
            const retorno = await response.json();

            for (const itemDeposito of retorno.ItemWarehouseInfoCollection) {
                if (itemDeposito.WarehouseCode === body.DocumentLines[0].WarehouseCode) {
                    if (documentLine.Quantity > itemDeposito.InStock) {
                        return NextResponse.json({ error: { message: { value: `Item ${documentLine.ItemDescription} sem quantidade no estoque!` } } })
                    }
                }
            }
        }
    }

    const json = {
        DocDueDate: body.DocDueDate,
        BPL_IDAssignedToInvoice: body.BPL_IDAssignedToInvoice,
        DocumentLines: [],
        U_KITCARGA: body.U_KITCARGA,
        DocumentAdditionalExpenses: body.DocumentAdditionalExpenses
    }

    for (const documentLine of body.DocumentLines) {
        json.DocumentLines.push({
            BaseType: 23,
            BaseLine: documentLine.LineNum,
            BaseEntry: body.DocEntry,
            Quantity: documentLine.Quantity,
            Usage: documentLine.Usage
        });
    }

    const responseB = await fetch(`${env.URL_BASE}/Orders`, {
        method: 'post',
        headers: { "Cookie": `B1SESSION=${SessionId}; ROUTEID` },
        body: JSON.stringify(json)
    });
    const retornoB = await responseB.json();

    const pipeResponse = await fetch(`${env.PIPERUN_API_URL}/auth`, {
        headers: {
            'Content-Type': 'application/json'
        },
        method: 'POST',
        body: JSON.stringify({
            email: env.PIPERUN_USER_EMAIL,
            password: env.PIPERUN_USER_PASSWORD
        })
    })
    const pipeData = await pipeResponse.json()
    const piperunToken = pipeData.data.me.token

    const pipeResponseB = await fetch(`${env.PIPERUN_API_URL}/deals?title=Orçamento ${body.DocNum}`, {
        headers: {
            'token': piperunToken
        }
    })
    const { data: deals } = await pipeResponseB.json()

    const deal = {
        id: deals[0].id,
        hash: deals[0].hash,
        account_id: deals[0].account_id,
        pipeline_id: deals[0].pipeline_id,
        stage_id: Number(env.STAGE_FECHAMENTO_ID),
        started_in_stage_id: deals[0].started_in_stage_id,
        created_at: deals[0].created_at,
        title: deals[0].title,
        status: deals[0].status,
        deleted: deals[0].deleted,
        freezed: deals[0].freezed,
        value: deals[0].value,
        order: deals[0].order,
        updated_at: deals[0].updated_at,
        last_stage_updated_at: deals[0].last_stage_updated_at,
        lead_time: deals[0].lead_time
    }

    const pipeResponseC = await fetch(`${env.PIPERUN_API_URL}/deals/${deal.id}`, {
        method: 'PUT',
        body: JSON.stringify(deal),
        headers: {
            'token': piperunToken,
            'Content-Type': 'application/json'
        }
    })

    const pipeOutput = await pipeResponseC.json()

    const dealUpdated=  pipeOutput.data

    const dealB = {
        id: dealUpdated.id,
        hash: dealUpdated.hash,
        account_id: dealUpdated.account_id,
        pipeline_id: dealUpdated.pipeline_id,
        stage_id: dealUpdated.stage_id,
        started_in_stage_id: dealUpdated.started_in_stage_id,
        created_at: dealUpdated.created_at,
        title: dealUpdated.title,
        status: 1,
        deleted: dealUpdated.deleted,
        freezed: dealUpdated.freezed,
        value: dealUpdated.value,
        order: dealUpdated.order,
        updated_at: dealUpdated.updated_at,
        last_stage_updated_at: dealUpdated.last_stage_updated_at,
        lead_time: dealUpdated.lead_time
    }

    await fetch(`${env.PIPERUN_API_URL}/deals/${deal.id}`, {
        method: 'PUT',
        body: JSON.stringify(dealB),
        headers: {
            'token': piperunToken,
            'Content-Type': 'application/json'
        }
    })

    return NextResponse.json(retornoB);
}