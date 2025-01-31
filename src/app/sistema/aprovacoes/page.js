'use client';

import { formatarValor } from "@/utils/formatacao";
import { useRouter } from "next/navigation";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Toast } from "primereact/toast";
import React, { useRef, useState } from "react";

export default function Rascunhos() {

    const toastRef = useRef();

    const [listaRascunho, setListaRascunho] = useState([]);
    const [listarCarregando, setListarCarregando] = useState(false);
    const [salvarRascunhoParaDocumentoCarregando, setSalvarRascunhoParaDocumentoCarregando] = useState(false);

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

        const responseRascunho = await fetch(`/api/aprovacao`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoRascunho = await responseRascunho.json();

        setListaRascunho(retornoRascunho);
        setListarCarregando(false);
    }

    async function salvarRascunhoParaDocumento(rascunho) {
        setSalvarRascunhoParaDocumentoCarregando(true);

        const credenciaisLogin = JSON.parse(localStorage.getItem("CREDENCIAIS_LOGIN_FAST"));

        const responseSalvarRascunhoDocumento = await fetch('/api/salvar_rascunho_documento', {
            method: 'post',
            body: JSON.stringify({rascunho, base: credenciaisLogin.base})
        });
        const retornoSalvarRascunhoDocumento = await responseSalvarRascunhoDocumento.json();

        if (retornoSalvarRascunhoDocumento?.error) {
            setSalvarRascunhoParaDocumentoCarregando(false);
            toastRef.current.show({
                severity: 'error', summary: 'Algo de errado aconteceu!', detail: retornoSalvarRascunhoDocumento.error.message.value, sticky: true
            });
            return;
        }

        toastRef.current.show({
            severity: 'success', summary: 'Sucesso!', detail: 'Orçamento gerado com sucesso!', sticky: true
        });

        await listar();

        setSalvarRascunhoParaDocumentoCarregando(false);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <header style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <h1>Aprovações</h1>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, border: '1px solid lightgray', borderRadius: 20, padding: 20 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20 }}>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button label="Listar" onClick={listar} loading={listarCarregando} />
                    </div>
                </div>
            </header>
            <main style={{ padding: 20 }}>
                <DataTable
                    emptyMessage="Nenhum rascunho listado"
                    removableSort
                    value={listaRascunho}
                >
                    <Column sortable header="Número" field="DocNum" />
                    <Column sortable header="Código do Parceiro de Negócios" field="CardCode" />
                    <Column sortable header="Nome do Parceiro de Negócios" field="CardName" />
                    <Column sortable header="Valor Total" field="DocTotal" body={rascunho => formatarValor(rascunho.DocTotal)} />
                    <Column sortable header="Motivo" field="Remarks" />
                    <Column sortable header="Status" field="Status" body={rascunho => rascunho.Status === 'Y' ? (
                        <p style={{ color: 'green' }}><i className="pi pi-circle-fill"></i> Aprovado</p>
                    ) : rascunho.Status === 'N' ? (
                        <p style={{ color: 'red' }}><i className="pi pi-circle-fill"></i> Reprovado</p>
                    ) : rascunho.Status === 'W' ? (
                        <p style={{ color: 'orange' }}><i className="pi pi-circle-fill"></i> Aguardando aprovação</p>
                    ) : 'Sem status'} />
                    <Column body={(rascunho, { rowIndex }) => (
                        rascunho.Status === 'Y' ? (
                            <React.Fragment>
                                <Button icon="pi pi-arrow-right" onClick={() => salvarRascunhoParaDocumento(rascunho)} loading={salvarRascunhoParaDocumentoCarregando} />
                            </React.Fragment>
                        ) : ''
                    )} />
                </DataTable>
            </main>
        </React.Fragment>
    )
}