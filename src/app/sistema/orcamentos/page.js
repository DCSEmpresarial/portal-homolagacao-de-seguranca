'use client';

import { formatarData, formatarValor } from "@/utils/formatacao";
import { useRouter } from "next/navigation";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import React, { useRef, useState } from "react";

export default function Orcamentos() {

    const router = useRouter();

    const toastRef = useRef();


    const [docNum, setDocNum] = useState('');
    const [cardCode, setCardCode] = useState('');
    const [cardName, setCardName] = useState('');
    const [listaOrcamento, setListaOrcamento] = useState([]);
    const [listarCarregando, setListarCarregando] = useState(false);

    async function listar() {
        setListarCarregando(true);

        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        if (retornoLogin?.error) {
            setListarCarregando(false);
            toastRef.current.show({
                severity: 'error', summary: "Algo de errado aconteceu!", detail: retornoLogin.error.message.value
            });
            return;
        }

        const { SessionId } = retornoLogin;
        // pegar item da local storage
        const items = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");
        // colete somente o parceiropipe do item
        const item = JSON.parse(items)
        const itemCode = item.parceiropipe
        
        
        const responseOrcamento = await fetch(`/api/orcamento?DocNum=${docNum}&CardCode=${itemCode}&CardName=${cardName}&DocEntry=`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoOrcamento = await responseOrcamento.json();

        setListaOrcamento(retornoOrcamento.value);
        setListarCarregando(false);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <header style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h1>Orçamentos</h1>

                    <Button label="Novo" onClick={() => window.open('/sistema/orcamentos/novo')} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, border: '1px solid lightgray', borderRadius: 20, padding: 20 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Número</label>
                            <InputText onChange={e => setDocNum(e.target.value)} value={docNum} />
                        </div>
                        <div style={{ display: 'none', flexDirection: 'column', gap: 5 }}>
                            <label>Código do Parceiro de Negócios</label>
                            <InputText onChange={e => setCardCode(e.target.value)} value={cardCode} />
                        </div>
                        <div style={{ display: 'none', flexDirection: 'column', gap: 5 }}>
                            <label>Nome do Parceiro de Negócios</label>
                            <InputText onChange={e => setCardName(e.target.value)} value={cardName} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button label="Listar" onClick={listar} loading={listarCarregando} />
                    </div>
                </div>
            </header>
            <main style={{ padding: 20 }}>
                <DataTable
                    emptyMessage="Nenhum orçamento listado"
                    removableSort
                    value={listaOrcamento}
                >
                    <Column sortable header="Número" field="DocNum" />
                    <Column sortable header="Código do Parceiro de Negócios" field="CardCode" />
                    <Column sortable header="Nome do Parceiro de Negócios" field="CardName" />
                    <Column sortable header="Data de Cadastro" field="DocDate" body={orcamento => formatarData(orcamento.DocDate)} />
                    <Column sortable header="Data de Entrega" field="DocDueDate" body={orcamento => formatarData(orcamento.DocDueDate)} />
                    <Column sortable header="Valor Total" field="DocTotal" body={orcamento => formatarValor(orcamento.DocTotal)} />
                    <Column body={orcamento => <Button icon="pi pi-arrow-right" onClick={() => window.open(`/sistema/orcamentos/${orcamento.DocNum}`)} />} />
                </DataTable>
            </main>
        </React.Fragment>
    )
}