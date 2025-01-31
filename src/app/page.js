'use client';

import Image from "next/image";
import React, { useRef, useState } from "react";
import logo from '@/../public/logo.webp';
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { useRouter } from "next/navigation";
import { Toast } from "primereact/toast";
import { BASES_SAP } from "@/utils/constants";

export default function Login() {

  const listaBase = [
    { label: "Produção", value: BASES_SAP.producao },
    { label: "Desenvolvimento", value: BASES_SAP.homologacao }
  ];

  const router = useRouter();

  const toastRef = useRef();

  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [base, setBase] = useState(BASES_SAP.producao);
  const [entrarCarregando, setEntrarCarregando] = useState(false);
  const [formErro, setFormErro] = useState({});

  async function entrar(eventoFormulario) {
    eventoFormulario.preventDefault();
    setEntrarCarregando(true);
    setFormErro({});  

    const response = await fetch('/api/login', {
      method: 'post',
      body: JSON.stringify({ usuario, senha, base })
    });
    const retorno = await response.json();

    if (retorno?.formErro) {
      setEntrarCarregando(false);
      setFormErro(retorno.formErro);
      return;
    }
    console.log(retorno);
    if (retorno.error) {
      setEntrarCarregando(false);
      toastRef.current.show({
        severity: 'error', summary: 'Algo deu errado!', detail: retorno.error.message.value
      });
      return;
    }

    const franqueado = await fetch("/api/franqueado", {
      method: "GET",
      headers: { "Usuario": usuario },
      cache: 'no-store'
    })

    const reFranqueado = await franqueado.json()
    console.log(reFranqueado.value[0]);
    const retornoFranqueado = reFranqueado.value[0].U_Franqueado
    const retornoPipeId = reFranqueado.value[0].U_ID_PN


    localStorage.setItem("CREDENCIAIS_LOGIN_FAST", JSON.stringify({ usuario: process.env.NEXT_PUBLIC_USUARIO_LOGIN, senha: process.env.NEXT_PUBLIC_USUARIO_PASSWORD, franqueado: retornoFranqueado, parceiropipe: retornoPipeId, UserCode: reFranqueado.value[0].UserCode, base }));

    router.push('/sistema/boas-vindas');

    setEntrarCarregando(false);
  }

  return (
    <React.Fragment>
      <Toast ref={toastRef} />

      <header style={{ height: 'var(--header-height)', backgroundColor: 'var(--cor-secundaria)', display: 'flex', alignItems: 'center', padding: 20 }}>
        <Image src={logo} style={{ width: 'auto', height: '100%', objectFit: 'contain' }} />
      </header>
      <main style={{ height: 'var(--full-main-height)' }}>
        <div style={{ width: 1000, height: '100%', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Image src={logo} style={{ width: '70%', height: 'auto', objectFit: 'contain' }} />
          </div>
          <form
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20 }}
            onSubmit={entrar}
          >
            <h1>Login</h1>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label>Usuário</label>
              <InputText className={formErro?.usuario && 'p-invalid'} onChange={e => setUsuario(e.target.value)} value={usuario} />
              <small style={{ color: 'red' }}>{formErro?.usuario}</small>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label>Senha</label>
              <InputText type="password" className={formErro?.senha && 'p-invalid'} onChange={e => setSenha(e.target.value)} value={senha} />
              <small style={{ color: 'red' }}>{formErro?.senha}</small>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <label>Base</label>
              <Dropdown options={listaBase} onChange={e => setBase(e.value)} value={base} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button label="Entrar" type="submit" loading={entrarCarregando} />
            </div>
          </form>
        </div>
      </main>
    </React.Fragment>
  )
}
