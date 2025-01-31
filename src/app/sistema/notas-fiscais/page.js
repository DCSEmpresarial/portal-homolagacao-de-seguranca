'use client';

import { formatarData, formatarValor } from "@/utils/formatacao";
import { useRouter } from "next/navigation";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import React, { useRef, useState } from "react";

export default function NotasFiscais() {

    const router = useRouter();

    const toastRef = useRef();


    const [docNum, setDocNum] = useState('');
    const [cardCode, setCardCode] = useState('');
    const [cardName, setCardName] = useState('');
    const [listaNotaFiscal, setListaNotaFiscal] = useState([]);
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

        const responseNotaFiscal = await fetch(`/api/nota_fiscal?DocNum=${docNum}&CardCode=${cardCode}&CardName=${cardName}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoNotaFiscal = await responseNotaFiscal.json();

        setListaNotaFiscal(retornoNotaFiscal.value);
        setListarCarregando(false);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <header style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h1>Notas Fiscais</h1>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, border: '1px solid lightgray', borderRadius: 20, padding: 20 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Número</label>
                            <InputText onChange={e => setDocNum(e.target.value)} value={docNum} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Código do Parceiro de Negócios</label>
                            <InputText onChange={e => setCardCode(e.target.value)} value={cardCode} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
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
                    emptyMessage="Nenhuma nota fiscal listada"
                    removableSort
                    value={listaNotaFiscal}
                >
                    <Column sortable header="Número" field="DocNum" />
                    <Column sortable header="Código do Parceiro de Negócios" field="CardCode" />
                    <Column sortable header="Nome do Parceiro de Negócios" field="CardName" />
                    <Column sortable header="Data de Cadastro" field="DocDate" body={notaFiscal => formatarData(notaFiscal.DocDate)} />
                    <Column sortable header="Valor Total" field="DocTotal" body={notaFiscal => formatarValor(notaFiscal.DocTotal)} />
                    <Column body={notaFiscal => <Button icon="pi pi-arrow-right" onClick={() => window.open(`/sistema/notas-fiscais/${notaFiscal.DocNum}`)} />} />
                </DataTable>
            </main>
        </React.Fragment>
    )
}