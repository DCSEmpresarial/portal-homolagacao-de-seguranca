'use client';

import { useParams } from "next/navigation";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useRef, useState } from "react";
import { formatarCPFCNPJ } from "@/utils/formatacao";
import { Toast } from "primereact/toast";

export default function ParceiroNegocioDetalhe() {
    const PARCEIRO_NEGOCIO_BASE = { BPAddresses: [] };
    const ENDERECO_COBRANCA_BASE = { AddressName: "COBRANÇA", AddressType: "bo_BillTo", Country: 'BR', RowNum: 0 };
    const ENDERECO_ENTREGA_BASE = { AddressName: "ENTREGA", AddressType: "bo_ShipTo", Country: 'BR', RowNum: 1 };

    const params = useParams();

    const toastRef = useRef();

    const [salvarCarregando, setSalvarCarregando] = useState(false);
    const [grupoParceiroNegocioCarregando, setGrupoParceiroNegocioCarregando] = useState(true);
    const [listaEstadoCarregando, setListaEstadoCarregando] = useState(true);
    const [listaMunicipioCobrancaCarregando, setListaMunicipioCobrancaCarregando] = useState(false);
    const [listaMunicipioEntregaCarregando, setListaMunicipioEntregaCarregando] = useState(false);

    const [listaGrupoParceiroNegocio, setListaGrupoParceiroNegocio] = useState([]);
    const [listaEstado, setListaEstado] = useState([]);
    const [listaMunicipioCobranca, setListaMunicipioCobranca] = useState([]);
    const [listaMunicipioEntrega, setListaMunicipioEntrega] = useState([]);

    const [parceiroNegocio, setParceiroNegocio] = useState(PARCEIRO_NEGOCIO_BASE);
    const [grupoParceiroNegocio, setGrupoParceiroNegocio] = useState(null);
    const [estadoCobranca, setEstadoCobranca] = useState(null);
    const [estadoEntrega, setEstadoEntrega] = useState(null);
    const [municipioCobranca, setMunicipioCobranca] = useState(null);
    const [municipioEntrega, setMunicipioEntrega] = useState(null);
    const [enderecoCobranca, setEnderecoCobranca] = useState(ENDERECO_COBRANCA_BASE);
    const [enderecoEntrega, setEnderecoEntrega] = useState(ENDERECO_ENTREGA_BASE);

    const [formErros, setFormErros] = useState({});
    const [formErrosEnderecoCobranca, setFormErrosEnderecoCobranca] = useState({});
    const [formErrosEnderecoEntrega, setFormErrosEnderecoEntrega] = useState({});

    useEffect(() => {
        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");
        let SessionId;

        fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        }).then(response => response.json())
            .then(retorno => {
                SessionId = retorno.SessionId;
                let listaEstado;
                let listaGrupoParceiroNegocio;

                fetch('/api/grupo_parceiro_negocio', {
                    headers: { SessionId },
                    cache: 'no-store'
                }).then(response => response.json())
                    .then(retorno => {
                        listaGrupoParceiroNegocio = retorno.value;

                        setListaGrupoParceiroNegocio(retorno.value);
                        setGrupoParceiroNegocioCarregando(false);

                        fetch('/api/estado', {
                            headers: { SessionId },
                            cache: 'no-store'
                        }).then(response => response.json())
                            .then(retorno => {
                                listaEstado = retorno;

                                setListaEstado(retorno);
                                setListaEstadoCarregando(false);

                                if (params.CardCode !== 'novo') {
                                    fetch(`/api/parceiro_negocio?CardCode=${params.CardCode}&CardName=&Password=`, {
                                        headers: { SessionId },
                                        cache: 'no-store'
                                    }).then(response => response.json())
                                        .then(retorno => {
                                            const parceiroNegocios = retorno.value[0];

                                            setParceiroNegocio(parceiroNegocios);

                                            for (const grupoParceiroNegocio of listaGrupoParceiroNegocio) {
                                                if (parceiroNegocios.GroupCode === grupoParceiroNegocio.Code) {
                                                    setGrupoParceiroNegocio(grupoParceiroNegocio);
                                                }
                                            }

                                            for (const endereco of parceiroNegocios.BPAddresses) {
                                                if (endereco.AddressName === 'COBRANÇA') {
                                                    setEnderecoCobranca(endereco);
                                                }
                                                if (endereco.AddressName === 'ENTREGA') {
                                                    setEnderecoEntrega(endereco);
                                                }

                                                for (const estado of listaEstado) {
                                                    if (endereco.State === estado.Code) {
                                                        if (endereco.AddressName === 'COBRANÇA') {
                                                            setEstadoCobranca(estado);

                                                            listarMunicipioCobranca(estado)
                                                                .then(retorno => {
                                                                    for (const municipio of retorno) {
                                                                        if (endereco.County === municipio.AbsId) {
                                                                            setMunicipioCobranca(municipio);
                                                                        }
                                                                    }
                                                                });
                                                        }
                                                        if (endereco.AddressName === 'ENTREGA') {
                                                            setEstadoEntrega(estado);

                                                            listarMunicipioEntrega(estado)
                                                                .then(retorno => {
                                                                    for (const municipio of retorno) {
                                                                        if (endereco.County === municipio.AbsId) {
                                                                            setMunicipioEntrega(municipio);
                                                                        }
                                                                    }
                                                                });
                                                        }
                                                    }
                                                }
                                            }
                                        });
                                }
                            });
                    });
            });
    }, []);

    async function listarMunicipioCobranca(estadoCobranca) {
        setListaMunicipioCobrancaCarregando(true);
        setMunicipioCobranca(null);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        const SessionId = retornoLogin.SessionId;

        const responseMunicipio = await fetch(`/api/municipio/${estadoCobranca.Code}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const listaMunicipio = await responseMunicipio.json();

        setListaMunicipioCobranca(listaMunicipio);
        setListaMunicipioCobrancaCarregando(false);

        return listaMunicipio;
    }

    async function listarMunicipioEntrega(estadoEntrega) {
        setListaMunicipioEntregaCarregando(true);
        setMunicipioEntrega(null);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        const SessionId = retornoLogin.SessionId;

        const responseMunicipio = await fetch(`/api/municipio/${estadoEntrega.Code}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const listaMunicipio = await responseMunicipio.json();

        setListaMunicipioEntrega(listaMunicipio);
        setListaMunicipioEntregaCarregando(false);

        return listaMunicipio;
    }

    async function copiarEnderecoCobranca() {
        setEnderecoEntrega({ ...enderecoCobranca, ...ENDERECO_ENTREGA_BASE });
        setEstadoEntrega(estadoCobranca);

        if (estadoCobranca) {
            await listarMunicipioEntrega(estadoCobranca);
        }

        setMunicipioEntrega(municipioCobranca);
    }

    async function salvar() {
        setSalvarCarregando(true);
        setFormErros({});
        setFormErrosEnderecoCobranca({});
        setFormErrosEnderecoEntrega({});

        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        const vParceiroNegocio = { ...parceiroNegocio };
        vParceiroNegocio.BPAddresses = [];
        vParceiroNegocio.BPAddresses.push(enderecoCobranca);
        vParceiroNegocio.BPAddresses.push(enderecoEntrega);
        const responseParceiroNegocio = await fetch('/api/parceiro_negocio', {
            headers: { SessionId },
            method: 'post',
            body: JSON.stringify(vParceiroNegocio)
        });
        const retornoParceiroNegocio = await responseParceiroNegocio.json();

        if (retornoParceiroNegocio?.formErros) {
            setSalvarCarregando(false);

            if (retornoParceiroNegocio.formErros?.BPAddresses) {
                const errosEnderecos = retornoParceiroNegocio.formErros.BPAddresses;

                for (const errosEndereco of errosEnderecos) {
                    if (errosEndereco.AddressName === 'COBRANÇA') {
                        setFormErrosEnderecoCobranca(errosEndereco);
                    }
                    if (errosEndereco.AddressName === 'ENTREGA') {
                        setFormErrosEnderecoEntrega(errosEndereco);
                    }
                }

                delete retornoParceiroNegocio.formErros.BPAddresses;
            }

            setFormErros(retornoParceiroNegocio.formErros);
            return;
        }

        if (retornoParceiroNegocio?.error) {
            setSalvarCarregando(false);
            toastRef.current.show({
                severity: 'error', summary: 'Algo deu errado!', detail: retornoParceiroNegocio.error.message.value,
            });
            return;
        }

        toastRef.current.show({
            severity: 'success', summary: "Sucesso!", detail: 'Informações armazenadas com sucesso!'
        });

        setParceiroNegocio(retornoParceiroNegocio);

        for (const endereco of retornoParceiroNegocio.BPAddresses) {
            if (endereco.AddressName === 'COBRANÇA') {
                setEnderecoCobranca(endereco);
            }
            if (endereco.AddressName === 'ENTREGA') {
                setEnderecoEntrega(endereco);
            }
        }

        setSalvarCarregando(false);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <header style={{ padding: 20 }}>
                <h1>{!parceiroNegocio?.CardCode ? 'Novo Parceiro de Negócios' : `Parceiro de Negócios ${parceiroNegocio.CardCode}`}</h1>
            </header>
            <main style={{ padding: 20, paddingTop: 0 }}>
                <form
                    style={{ width: '100%' }}
                    onSubmit={e => e.preventDefault()}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: 20, border: '1px solid lightgray', borderRadius: 20 }}>
                        <h3>Dados Pessoais</h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            <label>Grupo de PN</label>
                            <Dropdown
                                className={formErros?.GroupCode && 'p-invalid'}
                                style={{ width: 600 }}
                                disabled={grupoParceiroNegocioCarregando}
                                placeholder={grupoParceiroNegocioCarregando && 'Carregando...'}
                                options={listaGrupoParceiroNegocio}
                                value={grupoParceiroNegocio}
                                onChange={e => {
                                    setGrupoParceiroNegocio(e.value);
                                    setParceiroNegocio({
                                        ...parceiroNegocio,
                                        GroupCode: e.value?.Code,
                                        Series: e.value?.U_codigo_serie
                                    });
                                }}
                                optionLabel="Name"
                                filter
                                showFilterClear
                                showClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.GroupCode}</small>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Nome</label>
                                <InputText className={formErros?.CardName && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, CardName: e.target.value })} value={parceiroNegocio?.CardName} />
                                <small style={{ color: 'red' }}>{formErros?.CardName}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Nome Fantasia</label>
                                <InputText className={formErros?.CardForeignName && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, CardForeignName: e.target.value })} value={parceiroNegocio?.CardForeignName} />
                                <small style={{ color: 'red' }}>{formErros?.CardForeignName}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>CNPJ</label>
                                <InputText className={formErros?.Password && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, Password: formatarCPFCNPJ(e.target.value) })} value={parceiroNegocio?.Password} />
                                <small style={{ color: 'red' }}>{formErros?.Password}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>DDD</label>
                                <InputText className={formErros?.Phone2 && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, Phone2: e.target.value })} value={parceiroNegocio?.Phone2} />
                                <small style={{ color: 'red' }}>{formErros?.Phone2}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Telefone</label>
                                <InputText className={formErros?.Phone1 && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, Phone1: e.target.value })} value={parceiroNegocio?.Phone1} />
                                <small style={{ color: 'red' }}>{formErros?.Phone1}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Celular</label>
                                <InputText className={formErros?.Cellular && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, Cellular: e.target.value })} value={parceiroNegocio?.Cellular} />
                                <small style={{ color: 'red' }}>{formErros?.Cellular}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>E-mail</label>
                                <InputText className={formErros?.EmailAddress && 'p-invalid'} onChange={e => setParceiroNegocio({ ...parceiroNegocio, EmailAddress: e.target.value })} value={parceiroNegocio?.EmailAddress} />
                                <small style={{ color: 'red' }}>{formErros?.EmailAddress}</small>
                            </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Pré-venda</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                className={formErros?.U_PREVENDA && 'p-invalid'}
                                onChange={(e) => {
                                    setParceiroNegocio({
                                        ...parceiroNegocio,
                                        U_PREVENDA: e.value
                                    });
                                }}
                                options={[
                                    { label: 'Não', value: 'N' },
                                    { label: 'Interno (Google)', value: 'I' },
                                    { label: 'Piperun', value: 'P' },
                                ]}
                                value={parceiroNegocio?.U_PREVENDA}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.U_PREVENDA}</small>
                        </div>
                        </div>

                        <h3>Endereço de Cobrança</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>CEP</label>
                                <InputText className={formErrosEnderecoCobranca?.ZipCode && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, ZipCode: e.target.value })} value={enderecoCobranca.ZipCode} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.ZipCode}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Tipo de Logradouro</label>
                                <InputText className={formErrosEnderecoCobranca?.TypeOfAddress && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, TypeOfAddress: e.target.value })} value={enderecoCobranca.TypeOfAddress} />
                                {formErrosEnderecoCobranca?.TypeOfAddress ? (
                                    <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.TypeOfAddress}</small>
                                ) : (
                                    <small>Ex: Rua, Rodovia, Avenida...</small>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Logradouro</label>
                                <InputText className={formErrosEnderecoCobranca?.Street && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, Street: e.target.value })} value={enderecoCobranca.Street} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.Street}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Número</label>
                                <InputText className={formErrosEnderecoCobranca?.StreetNo && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, StreetNo: e.target.value })} value={enderecoCobranca.StreetNo} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.StreetNo}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Complemento</label>
                                <InputText className={formErrosEnderecoCobranca?.BuildingFloorRoom && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, BuildingFloorRoom: e.target.value })} value={enderecoCobranca.BuildingFloorRoom} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.BuildingFloorRoom}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Bairro</label>
                                <InputText className={formErrosEnderecoCobranca?.Block && 'p-invalid'} onChange={e => setEnderecoCobranca({ ...enderecoCobranca, Block: e.target.value })} value={enderecoCobranca.Block} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.Block}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Estado</label>
                                <Dropdown
                                    className={formErrosEnderecoCobranca?.State && 'p-invalid'}
                                    disabled={listaEstadoCarregando}
                                    placeholder={listaEstadoCarregando && 'Carregando...'}
                                    options={listaEstado}
                                    value={estadoCobranca}
                                    onChange={e => {
                                        setEstadoCobranca(e.value);
                                        setEnderecoCobranca({
                                            ...enderecoCobranca,
                                            State: e.value?.Code
                                        });
                                        if (!e.value) {
                                            setListaMunicipioCobranca(null);
                                        } else {
                                            listarMunicipioCobranca(e.value);
                                        }
                                    }}
                                    optionLabel="Name"
                                    filter
                                    showFilterClear
                                    showClear
                                />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.State}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Município</label>
                                <Dropdown
                                    disabled={!estadoCobranca || listaMunicipioCobrancaCarregando}
                                    className={formErrosEnderecoCobranca?.County && 'p-invalid'}
                                    placeholder={listaMunicipioCobrancaCarregando && 'Carregando...'}
                                    options={listaMunicipioCobranca}
                                    value={municipioCobranca}
                                    onChange={e => {
                                        setMunicipioCobranca(e.value);
                                        setEnderecoCobranca({
                                            ...enderecoCobranca,
                                            County: e.value?.AbsId,
                                            City: e.value?.Name
                                        });
                                    }}
                                    optionLabel="Name"
                                    filter
                                    showFilterClear
                                    showClear
                                />
                                <small style={{ color: 'red' }}>{formErrosEnderecoCobranca?.County}</small>
                            </div>
                        </div>

                        <div style={{ display: "flex", alignItems: 'center', gap: 20 }}>
                            <h3>Endereço de Entrega</h3>
                            <Button label="Copiar Endereço de Cobrança" onClick={copiarEnderecoCobranca} />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>CEP</label>
                                <InputText className={formErrosEnderecoEntrega?.ZipCode && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, ZipCode: e.target.value })} value={enderecoEntrega.ZipCode} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.ZipCode}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Tipo de Logradouro</label>
                                <InputText className={formErrosEnderecoEntrega?.TypeOfAddress && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, TypeOfAddress: e.target.value })} value={enderecoEntrega.TypeOfAddress} />
                                {formErrosEnderecoEntrega?.TypeOfAddress ? (
                                    <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.TypeOfAddress}</small>
                                ) : (
                                    <small>Ex: Rua, Rodovia, Avenida...</small>
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Logradouro</label>
                                <InputText className={formErrosEnderecoEntrega?.Street && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, Street: e.target.value })} value={enderecoEntrega.Street} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.Street}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Número</label>
                                <InputText className={formErrosEnderecoEntrega?.StreetNo && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, StreetNo: e.target.value })} value={enderecoEntrega.StreetNo} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.StreetNo}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Complemento</label>
                                <InputText className={formErrosEnderecoEntrega?.BuildingFloorRoom && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, BuildingFloorRoom: e.target.value })} value={enderecoEntrega.BuildingFloorRoom} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.BuildingFloorRoom}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Bairro</label>
                                <InputText className={formErrosEnderecoEntrega?.Block && 'p-invalid'} onChange={e => setEnderecoEntrega({ ...enderecoEntrega, Block: e.target.value })} value={enderecoEntrega.Block} />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.Block}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Estado</label>
                                <Dropdown
                                    className={formErrosEnderecoEntrega?.State && 'p-invalid'}
                                    disabled={listaEstadoCarregando}
                                    placeholder={listaEstadoCarregando && 'Carregando...'}
                                    options={listaEstado}
                                    value={estadoEntrega}
                                    onChange={e => {
                                        setEstadoEntrega(e.value);
                                        setEnderecoEntrega({
                                            ...enderecoEntrega,
                                            State: e.value?.Code
                                        });
                                        if (!e.value) {
                                            setListaMunicipioEntrega(null);
                                        } else {
                                            listarMunicipioEntrega(e.value);
                                        }
                                    }}
                                    optionLabel="Name"
                                    filter
                                    showFilterClear
                                    showClear
                                />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.State}</small>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                <label>Município</label>
                                <Dropdown
                                    disabled={!estadoEntrega || listaMunicipioEntregaCarregando}
                                    className={formErrosEnderecoEntrega?.County && 'p-invalid'}
                                    placeholder={listaMunicipioEntregaCarregando && 'Carregando...'}
                                    options={listaMunicipioEntrega}
                                    value={municipioEntrega}
                                    onChange={e => {
                                        setMunicipioEntrega(e.value);
                                        setEnderecoEntrega({
                                            ...enderecoEntrega,
                                            County: e.value?.AbsId,
                                            City: e.value?.Name
                                        });
                                    }}
                                    optionLabel="Name"
                                    filter
                                    showFilterClear
                                    showClear
                                />
                                <small style={{ color: 'red' }}>{formErrosEnderecoEntrega?.County}</small>
                            </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                            <Button label="Salvar" type="button" onClick={salvar} loading={salvarCarregando} />
                        </div>
                    </div>
                </form>
            </main>
        </React.Fragment>
    )
}