'use client';

import Image from "next/image";
import React, { useEffect, useState } from "react";
import logo from '@/../public/logo.webp';
import { useParams } from "next/navigation";
import { formatarData, formatarValor } from "@/utils/formatacao";

export default function Impressao() {

    const params = useParams();

    const [notaFiscal, setNotaFiscal] = useState(null);
    const [parceiroNegocios, setParceiroNegocios] = useState(null);
    const [vendedor, setVendedor] = useState(null);
    const [condicaoPagamento, setCondicaoPagamento] = useState(null);
    const [formaPagamento, setFormaPagamento] = useState(null);
    const [filial, setFilial] = useState(null);
    const [valorFrete, setValorFrete] = useState(null);
    const [enderecoEntrega, setEnderecoEntrega] = useState(null);
    const [calcImpostoItem, setCalcImpostoItem] = useState(null);
    const [documentLineFCP, setDocumentLineFCP] = useState(null);
    const [documentLineICMS, setDocumentLineICMS] = useState(null);

    const [listaVendedor, setListaVendedor] = useState([]);
    const [listaCondicaoPagamento, setListaCondicaoPagamento] = useState([]);
    const [listaFormaPagamento, setListaFormaPagamento] = useState([]);
    const [listaFilial, setListaFilial] = useState([]);
    const [listaDocumentLine, setListaDocumentLine] = useState([]);
    const [listaListaPreco, setListaListaPreco] = useState([]);
    const [listaPreco, setListaPreco] = useState(null);
    const [listaCalcImpostoItem, setListaCalcImpostoItem] = useState([]);
    const [listaUtilizacao, setListaUtilizacao] = useState([]);

    const [listaVendedorCarregando, setListaVendedorCarregando] = useState(true);
    const [listaCondicaoPagamentoCarregando, setListaCondicaoPagamentoCarregando] = useState(true);
    const [listaFormaPagamentoCarregando, setListaFormaPagamentoCarregando] = useState(true);
    const [listaFilialCarregando, setListaFilialCarregando] = useState(true);
    const [listaListaPrecoCarregando, setListaListaPrecoCarregando] = useState(true);
    const [listaUtilizacaoCarregando, setListaUtilizacaoCarregando] = useState(true);

    useEffect(() => {
        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");
        let SessionId;
        let listaVendedor;
        let listaCondicaoPagamento;
        let listaFormaPagamento;
        let listaFilial;
        let listaListaPreco;
        let enderecoEntrega;

        fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        }).then(response => response.json())
            .then(retorno => {
                SessionId = retorno.SessionId;

                fetch('/api/vendedor', {
                    headers: { SessionId },
                    cache: 'no-store'
                }).then(response => response.json())
                    .then(retorno => {
                        listaVendedor = retorno;

                        setListaVendedor(retorno);
                        setListaVendedorCarregando(false);

                        fetch('/api/condicao_pagamento', {
                            headers: { SessionId },
                            cache: 'no-store'
                        }).then(response => response.json())
                            .then(retorno => {
                                listaCondicaoPagamento = retorno;

                                setListaCondicaoPagamento(retorno);
                                setListaCondicaoPagamentoCarregando(false);

                                fetch('/api/forma_pagamento', {
                                    headers: { SessionId },
                                    cache: 'no-store'
                                }).then(response => response.json())
                                    .then(retorno => {
                                        listaFormaPagamento = retorno;

                                        setListaFormaPagamento(retorno);
                                        setListaFormaPagamentoCarregando(false);

                                        fetch('/api/filial', {
                                            headers: { SessionId },
                                            cache: 'no-store'
                                        }).then(response => response.json())
                                            .then(retorno => {
                                                listaFilial = retorno;

                                                setListaFilial(retorno);
                                                setListaFilialCarregando(false);

                                                fetch('/api/lista_preco', {
                                                    headers: { SessionId },
                                                    cache: 'no-store'
                                                }).then(response => response.json())
                                                    .then(retorno => {
                                                        listaListaPreco = retorno;

                                                        setListaListaPreco(retorno);
                                                        setListaListaPrecoCarregando(false);

                                                        fetch('/api/utilizacao', {
                                                            headers: { SessionId },
                                                            cache: 'no-store'
                                                        }).then(response => response.json())
                                                            .then(retorno => {
                                                                setListaUtilizacao(retorno);
                                                                setListaUtilizacaoCarregando(false);

                                                                fetch('/api/calc_imposto_item', {
                                                                    headers: { SessionId },
                                                                    cache: 'no-store'
                                                                }).then(response => response.json())
                                                                    .then(retorno => {
                                                                        setListaCalcImpostoItem(retorno);

                                                                        fetch(`/api/nota_fiscal?CardCode=&CardName=&DocNum=${params.NotaFiscalDocNum}`, {
                                                                            headers: { SessionId },
                                                                            cache: 'no-store'
                                                                        }).then(response => response.json())
                                                                            .then(retorno => {
                                                                                const notaFiscal = retorno.value[0];

                                                                                setNotaFiscal(notaFiscal);
                                                                                setListaDocumentLine(notaFiscal.DocumentLines);

                                                                                fetch(`/api/parceiro_negocio?CardCode=${notaFiscal.CardCode}&CardName=`, {
                                                                                    headers: { SessionId },
                                                                                    cache: 'no-store'
                                                                                }).then(response => response.json())
                                                                                    .then(retorno => {
                                                                                        const parceiroNegocios = retorno.value[0];
                                                                                        setParceiroNegocios(parceiroNegocios);

                                                                                        for (const endereco of parceiroNegocios.BPAddresses) {
                                                                                            if (endereco.AddressName === 'ENTREGA') {
                                                                                                enderecoEntrega = endereco;
                                                                                                setEnderecoEntrega(endereco);
                                                                                            }
                                                                                        }
                                                                                    });

                                                                                if (notaFiscal?.DocumentAdditionalExpenses?.[0]?.LineTotal) {
                                                                                    setValorFrete(notaFiscal.DocumentAdditionalExpenses[0].LineTotal);
                                                                                }

                                                                                for (const listaPreco of listaListaPreco) {
                                                                                    if (notaFiscal.DocumentLines[0].U_LISTA == listaPreco.PriceListNo) {
                                                                                        setListaPreco(listaPreco);
                                                                                    }
                                                                                }

                                                                                for (const vendedor of listaVendedor) {
                                                                                    if (vendedor.SalesEmployeeCode === notaFiscal.SalesPersonCode) {
                                                                                        setVendedor(vendedor);
                                                                                    }
                                                                                }

                                                                                for (const condicaoPagamento of listaCondicaoPagamento) {
                                                                                    if (condicaoPagamento.GroupNumber === notaFiscal.PaymentGroupCode) {
                                                                                        setCondicaoPagamento(condicaoPagamento);
                                                                                    }
                                                                                }

                                                                                for (const formaPagamento of listaFormaPagamento) {
                                                                                    if (formaPagamento.PaymentMethodCode === notaFiscal.PaymentMethod) {
                                                                                        setFormaPagamento(formaPagamento);
                                                                                    }
                                                                                }

                                                                                for (const filial of listaFilial) {
                                                                                    if (filial.BPLID === notaFiscal.BPL_IDAssignedToInvoice) {
                                                                                        setFilial(filial);
                                                                                    }
                                                                                }

                                                                                let documentLineFCP = {};
                                                                                let documentLineICMS = {};

                                                                                for (const documentLine of notaFiscal?.DocumentLines) {
                                                                                    for (const lineTaxJurisdiction of documentLine?.LineTaxJurisdictions) {
                                                                                        if (lineTaxJurisdiction?.JurisdictionType === 32) {
                                                                                            documentLineFCP[documentLine.ItemCode] = Number(lineTaxJurisdiction.TaxRate).toFixed(2);
                                                                                        }
                                                                                        if (lineTaxJurisdiction?.JurisdictionType === 10) {
                                                                                            documentLineICMS[documentLine.ItemCode] = Number(lineTaxJurisdiction.TaxRate).toFixed(2);
                                                                                        }
                                                                                    }
                                                                                }

                                                                                if(!Object.keys(documentLineFCP).length) documentLineFCP = null
                                                                                if(!Object.keys(documentLineICMS).length) documentLineICMS = null

                                                                                setDocumentLineFCP(documentLineFCP);
                                                                                setDocumentLineICMS(documentLineICMS);
                                                                            });
                                                                    });
                                                            });
                                                    });
                                            });
                                    });
                            });
                    });
            })
    }, []);

    return (
        <React.Fragment>
            <header style={{ border: '3px solid darkred', borderRadius: 15, display: 'flex', alignItems: 'center' }}>
                <Image src={logo} style={{ width: 100, height: 100, objectFit: 'contain' }} />
                <div style={{ width: '100%', textAlign: 'center' }}>
                    <p style={{ fontSize: 14, fontWeight: 'bold' }}>{filial?.BPLName}</p>
                    {/* <p style={{ fontSize: 12 }}>End. AV DOUTOR SIMEAO DE FARIA, 0 - NOVA ERA - JUIZ DE FORA - MG</p> */}
                </div>
            </header>
            <main style={{ minHeight: 700 }}>
                <h1 style={{ fontSize: 20, color: 'darkred', textDecoration: 'none', textAlign: 'center', margin: 0 }}>Nota fiscal de Vendas</h1>
                <div style={{ borderTop: '5px solid darkred', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <p style={{ fontSize: 12 }}><strong>Nº:</strong>{notaFiscal?.DocNum}</p>
                    <p style={{ fontSize: 12 }}><strong>Vendedor:</strong>{listaVendedorCarregando ? 'Carregando...' : vendedor?.SalesEmployeeName}</p>
                    <p style={{ fontSize: 12 }}><strong>Lista de preço:</strong>{listaListaPrecoCarregando ? 'Carregando...' : listaPreco?.PriceListName}</p>
                    <p style={{ fontSize: 12 }}><strong>Data:</strong>{notaFiscal?.DocDate && formatarData(notaFiscal.DocDate)}</p>
                </div>
                <div style={{ borderTop: '1px solid darkred', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                    <div>
                        <p style={{ fontSize: 12 }}><strong>Cliente:</strong>{parceiroNegocios ? `${parceiroNegocios?.CardCode} - ${parceiroNegocios?.CardName}` : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>E-mail:</strong> {parceiroNegocios ? parceiroNegocios?.EmailAddress : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>Endereço:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.StreetS : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>Cidade:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.CityS : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>Tel:</strong> {parceiroNegocios ? `(${parceiroNegocios?.Phone2}) ${parceiroNegocios?.Phone1}` : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>CPF/CNPJ:</strong> {parceiroNegocios ? parceiroNegocios?.Password : 'Carregando...'}</p>
                    </div>
                    <div>
                        <p style={{ fontSize: 12 }}><strong>Contato:</strong></p>
                        <p style={{ fontSize: 12 }}><strong>Bairro:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.BlockS : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>Estado:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.StateS : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>Cep:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.ZipCodeS : 'Carregando...'}</p>
                        <p style={{ fontSize: 12 }}><strong>I.E:</strong> {notaFiscal ? notaFiscal?.TaxExtension?.TaxId1 : 'Carregando...'}</p>
                    </div>
                </div>
                <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: 'darkred', color: 'white', }}>
                        <th>Seq</th>
                        <th>Item</th>
                        <th>Unidade</th>
                        <th>Quantidade</th>
                        <th style={{ width: 100 }}>Preço Unit</th>
                        <th>Desconto</th>
                        <th>Total</th>
                        {documentLineFCP && <th>FCP</th>}
                        {documentLineICMS && <th>ICMS</th>}
                    </thead>
                    <tbody>
                        {!notaFiscal ? 'Carregando...' : notaFiscal?.DocumentLines.map(documentLine => (
                            <tr style={{ fontWeight: 'bold', borderBottom: '1px solid darkred' }}>
                                <td>{documentLine.LineNum}</td>
                                <td style={{ width: 200 }}>{documentLine.ItemCode} - {documentLine.ItemDescription}</td>
                                <td style={{ textAlign: 'center' }}>{documentLine.MeasureUnit}</td>
                                <td style={{ width: 100, textAlign: 'right' }}>{documentLine.Quantity}</td>
                                <td style={{ width: 100, textAlign: 'right' }}>{formatarValor(documentLine.UnitPrice)}</td>
                                <td style={{ width: 100, textAlign: 'right' }}>% 0,00</td>
                                <td style={{ width: 100, textAlign: 'right' }}>{formatarValor(documentLine.LineTotal)}</td>
                                {documentLineFCP && <td style={{ width: 100, textAlign: 'right' }}>% {documentLineFCP[documentLine.ItemCode]}</td>}
                                {documentLineICMS && <td style={{ width: 100, textAlign: 'right' }}>% {documentLineICMS[documentLine.ItemCode]}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </main>

            <footer style={{ borderTop: '5px solid darkred' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr' }}>
                    <div>
                        <p style={{ fontSize: 12 }}><strong>Forma de pagamento:</strong> {condicaoPagamento?.PaymentTermsGroupName}</p>
                        <p style={{ fontSize: 12 }}><strong>CNPJ P/Faturamento:</strong> {notaFiscal?.VATRegNum}</p>
                        <p style={{ fontSize: 12 }}><strong>Tipo de Frete:</strong> Não Definido</p>
                    </div>
                    <table border={1} style={{ fontSize: 12, borderCollapse: 'collapse' }}>
                        <thead>
                            <th></th>
                            <th></th>
                        </thead>
                        <tbody>
                            <tr>
                                <td><strong>Valor IPI</strong></td>
                                <td>R$ 0,00</td>
                                <td><strong>Desp. Importação</strong></td>
                                <td>R$ 0,00</td>
                            </tr>
                            <tr>
                                <td><strong>Valor Subst. Trib.</strong></td>
                                <td>R$ 0,00</td>
                                <td><strong>Frete</strong></td>
                                <td>{formatarValor(valorFrete)}</td>
                            </tr>
                            <tr>
                                <td><strong>Seguro</strong></td>
                                <td>R$ 0,00</td>
                                <td><strong>Outros</strong></td>
                                <td>R$ 0,00</td>
                            </tr>
                            <tr>
                                <td><strong>Desconto valor</strong></td>
                                <td>R$ 0,00</td>
                                <td><strong>Desconto prc.</strong></td>
                                <td>R$ 0,00</td>
                            </tr>
                            <tr>
                                <td><strong>Valor Mercadoria</strong></td>
                                <td>{notaFiscal?.DocTotal ? formatarValor(notaFiscal?.DocTotal) : 'Carregando...'}</td>
                                <td><strong>Total Geral</strong></td>
                                <td>{notaFiscal?.DocTotal ? formatarValor(notaFiscal?.DocTotal) : 'Carregando...'}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <strong style={{ fontSize: 12 }}>Obs da Nota Fiscal:</strong>
                <p style={{ fontSize: 14, color: 'darkred' }}>NOTA: VENCIMENTOS, SOMENTE CONSIDERAR QUE SEJAM ÀS SEXTAS-FEIRAS</p>

                <div style={{ fontSize: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 100, textAlign: 'center', marginTop: 50 }}>
                    <div>
                        <hr></hr>
                        <strong>Aprovação Fornecedor</strong>
                    </div>
                    <div>
                        <hr></hr>
                        <strong>Empresa</strong>
                    </div>
                </div>
            </footer>
        </React.Fragment>
    )
}