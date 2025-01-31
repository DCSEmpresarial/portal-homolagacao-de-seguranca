'use client';

import { useRouter } from "next/navigation";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { Toast } from "primereact/toast";
import React, { useRef, useState } from "react";

export default function ParceiroNegocio() {

    const router = useRouter();

    const toastRef = useRef();

    const [cardCode, setCardCode] = useState('');
    const [cardName, setCardName] = useState('');
    const [password, setPassword] = useState('');
    const [listaParceiroNegocio, setListaParceiroNegocio] = useState([]);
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

        const responseParceiroNegocio = await fetch(`/api/parceiro_negocio?CardCode=${cardCode}&CardName=${cardName}&Password=${password}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoParceiroNegocio = await responseParceiroNegocio.json();

        setListaParceiroNegocio(retornoParceiroNegocio.value);
        setListarCarregando(false);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <header style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h1>Parceiros de Negócios</h1>

                    <Button label="Novo" onClick={() => window.open('/sistema/parceiros-de-negocios/novo')} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, border: '1px solid lightgray', borderRadius: 20, padding: 20 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Código</label>
                            <InputText onChange={e => setCardCode(e.target.value)} value={cardCode} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Nome</label>
                            <InputText onChange={e => setCardName(e.target.value)} value={cardName} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>CPF/CNPJ</label>
                            <InputText onChange={e => setPassword(e.target.value)} value={password} />
                        </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button label="Listar" onClick={listar} loading={listarCarregando} />
                    </div>
                </div>
            </header>
            <main style={{ padding: 20 }}>
                <DataTable
                    emptyMessage="Nenhum Parceiro de Negócio listado"
                    removableSort
                    value={listaParceiroNegocio}
                >
                    <Column sortable header="Código" field="CardCode" />
                    <Column sortable header="Nome" field="CardName" />
                    <Column sortable header="CPF/CNPJ" field="Password" />
                    <Column sortable header="Validado" field="U_VALIDADO" body={parceiroNegocios => parceiroNegocios.U_VALIDADO === 'S' ? 'Sim' : parceiroNegocios.U_VALIDADO === 'N' ? 'Não' : parceiroNegocios.U_VALIDADO === 'V' ? 'Validar' : ''} />
                    <Column body={parceiroNegocio => <Button icon="pi pi-arrow-right" onClick={() => window.open(`/sistema/parceiros-de-negocios/${parceiroNegocio.CardCode}`)} />} />
                </DataTable>
            </main>
        </React.Fragment>
    )
}