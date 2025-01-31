'use client';

import { formatarData, formatarValor } from "@/utils/formatacao";
import { useRouter } from "next/navigation";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import React, { useEffect, useRef, useState } from "react";

export default function NotasFiscais() {

    const router = useRouter();

    const toastRef = useRef();

    const [docNum, setDocNum] = useState('');
    const [cardCode, setCardCode] = useState('');
    const [cardName, setCardName] = useState('');
    const [listaNotaFiscal, setListaNotaFiscal] = useState([]);
    const [listarCarregando, setListarCarregando] = useState(false);
    const [docDateInicial, setDocDateInicial] = useState('');
    const [docDateFinal, setDocDateFinal] = useState('');
    const [listaFilial, setListaFilial] = useState([]);
    const [filial, setFilial] = useState(null);
    const [listaLoja, setListaLoja] = useState([]);
    const [loja, setLoja] = useState(null);

    useEffect(() => {
        listarFilial();
        listarLoja();
    }, []);

    async function listarFilial() {

        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        if (retornoLogin?.error) {
            toastRef.current.show({
                severity: 'error', summary: "Algo de errado aconteceu!", detail: retornoLogin.error.message.value
            });
            return;
        }

        const { SessionId } = retornoLogin;

        const res = await fetch(`/api/filial`, {
            headers: { SessionId },
        });
        const resultado = await res.json();
        setListaFilial(resultado);
    }

    async function listarLoja() {

        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        if (retornoLogin?.error) {
            toastRef.current.show({
                severity: 'error', summary: "Algo de errado aconteceu!", detail: retornoLogin.error.message.value
            });
            return;
        }

        const { SessionId } = retornoLogin;

        const res = await fetch(`/api/loja`, {
            headers: { SessionId },
        });
        const resultado = await res.json();
        setListaLoja(resultado);
    }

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

        const responseNotaFiscal = await fetch(`/api/cupom_fiscal?DocNum=${docNum}&CardCode=${cardCode}&CardName=${cardName}&DocDateInicial=${docDateInicial?.toJSON?.() || ''}&DocDateFinal=${docDateFinal?.toJSON?.() || ''}&BPLID=${filial?.BPLID || ''}&Loja=${loja?.Name || ''}`, {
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
                <h1>Cupons Fiscais</h1>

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
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Filial</label>
                            <Dropdown
                                options={listaFilial}
                                optionLabel="BPLName"
                                onChange={e => setFilial(e.value)}
                                value={filial}
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Loja</label>
                            <Dropdown
                                options={listaLoja}
                                optionLabel="Name"
                                onChange={e => setLoja(e.value)}
                                value={loja}
                            />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Data de Cadastro Inicial</label>
                            <Calendar onChange={e => setDocDateInicial(e.value)} value={cardName} dateFormat="dd/mm/yy" />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Data de Cadastro Final</label>
                            <Calendar onChange={e => setDocDateFinal(e.value)} value={cardName} dateFormat="dd/mm/yy" />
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
                    <Column sortable header="Filial" field="BPLName" />
                    <Column sortable header="Loja" field="U_Loja" />
                    <Column sortable header="Data de Cadastro" field="DocDate" body={notaFiscal => formatarData(notaFiscal.DocDate)} />
                    <Column sortable header="Valor Total" field="DocTotal" body={notaFiscal => formatarValor(notaFiscal.DocTotal)} />
                    <Column body={notaFiscal => <Button icon="pi pi-arrow-right" onClick={() => window.open(`/sistema/notas-fiscais/${notaFiscal.DocNum}`)} />} />
                </DataTable>
            </main>
        </React.Fragment>
    )
}