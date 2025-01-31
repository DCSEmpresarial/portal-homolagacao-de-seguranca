'use client';

import Image from "next/image";
import React, { useEffect, useState } from "react";
import logo from '@/../public/logo.webp';
import { Button } from "primereact/button";
import Link from "next/link";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { useRouter } from "next/navigation";

export default function SistemaLayout({ children }) {

    const router = useRouter();
    const [franqueado, setFranqueado] = useState(false);

    function sair() {
        confirmDialog({
            message: 'Você tem certeza que deseja sair?',
            header: 'Confirmação',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'sim',
            rejectLabel: 'não',
            accept: () => {
                localStorage.removeItem('CREDENCIAIS_LOGIN_FAST');
                router.push('/');
            }
        });
    }

    useEffect(() => {
        const vfranque = localStorage.getItem("CREDENCIAIS_LOGIN_FAST")
        const vfranqueado = JSON.parse(vfranque)
        const franqueado = vfranqueado.franqueado
        setFranqueado(franqueado)
    }, [])

    return (
        <React.Fragment>
            <ConfirmDialog />

            {
                franqueado === "S" ?
                    <header style={{ height: 'var(--header-height)', backgroundColor: 'var(--cor-secundaria)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
                        <Image src={logo} style={{ width: 'auto', height: '100%', objectFit: 'contain' }} />

                        <nav style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
                            <Link href="/sistema/orcamentos" style={{ textDecoration: 'none', color: 'black' }}>Orçamentos</Link>
                            <Button className="p-button-link" icon="pi pi-power-off" onClick={sair} style={{ padding: 0, color: 'black' }} />
                        </nav>
                    </header> :
                    <header style={{ height: 'var(--header-height)', backgroundColor: 'var(--cor-secundaria)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
                        <Image src={logo} style={{ width: 'auto', height: '100%', objectFit: 'contain' }} />

                        <nav style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
                            <Link href="/sistema/parceiros-de-negocios" style={{ textDecoration: 'none', color: 'black' }}>Parceiros de Negócios</Link>
                            <Link href="/sistema/orcamentos" style={{ textDecoration: 'none', color: 'black' }}>Orçamentos</Link>
                            <Link href="/sistema/aprovacoes" style={{ textDecoration: 'none', color: 'black' }}>Aprovações</Link>
                            <Link href="/sistema/pedidos" style={{ textDecoration: 'none', color: 'black' }}>Pedidos</Link>
                            <Link href="/sistema/notas-fiscais" style={{ textDecoration: 'none', color: 'black' }}>Notas Fiscais</Link>
                            <Link href="/sistema/cupons-fiscais" style={{ textDecoration: 'none', color: 'black' }}>Cupons Fiscais</Link>
                            <Button className="p-button-link" icon="pi pi-power-off" onClick={sair} style={{ padding: 0, color: 'black' }} />
                        </nav>
                    </header>
            }

            {children}
        </React.Fragment>
    )
}