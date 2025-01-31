'use client';

import { formatarValor } from "@/utils/formatacao";
import { useParams } from "next/navigation";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import React, { useEffect, useRef, useState } from "react";

export default function PedidoDetalhe() {

    const toastRef = useRef();

    const params = useParams();

    const [dialogParceiroNegociosVisivel, setDialogParceiroNegociosVisivel] = useState(false);
    const [dialogParceiroNegociosNovoPedidoVisivel, setDialogParceiroNegociosNovoPedidoVisivel] = useState(false);
    const [dialogItemVisivel, setDialogItemVisivel] = useState(false);

    const [pedido, setPedido] = useState(null);
    const [parceiroNegocios, setParceiroNegocios] = useState(null);
    const [vendedor, setVendedor] = useState(null);
    const [meioPagamento, setCondicaoPagamento] = useState(null);
    const [formaPagamento, setFormaPagamento] = useState(null);
    const [filial, setFilial] = useState(null);
    const [item, setItem] = useState(null);
    const [deposito, setDeposito] = useState(null);
    const [documentLine, setDocumentLine] = useState(null);
    const [utilizacao, setUtilizacao] = useState(null);
    const [valorFrete, setValorFrete] = useState(null);
    const [cardCode, setCardCode] = useState("");
    const [cardName, setCardName] = useState("");
    const [password, setPassword] = useState("");
    const [itemCode, setItemCode] = useState("");
    const [itemName, setItemName] = useState("");
    const [valorTotal, setValorTotal] = useState(0);
    const [quantidadeEstoque, setQuantidadeEstoque] = useState(0);

    const [listaParceiroNegocios, setListaParceiroNegocios] = useState([]);
    const [listaVendedor, setListaVendedor] = useState([]);
    const [listaCondicaoPagamento, setListaCondicaoPagamento] = useState([]);
    const [listaFormaPagamento, setListaFormaPagamento] = useState([]);
    const [listaFilial, setListaFilial] = useState([]);
    const [listaItem, setListaItem] = useState([]);
    const [listaDeposito, setListaDeposito] = useState([]);
    const [listaDocumentLine, setListaDocumentLine] = useState([]);
    const [listaListaPreco, setListaListaPreco] = useState([]);
    const [listaPreco, setListaPreco] = useState(null);
    const [listaCalcImpostoItem, setListaCalcImpostoItem] = useState([]);
    const [listaUtilizacao, setListaUtilizacao] = useState([]);
    const [listaLoja, setListaLoja] = useState([]);

    const [formErros, setFormErros] = useState({});
    const [formErrosItem, setFormErrosItem] = useState({});

    const [salvarCarregando, setSalvarCarregando] = useState(false);
    const [cancelarCarregando, setCancelarCarregando] = useState(false);
    const [listaVendedorCarregando, setListaVendedorCarregando] = useState(true);
    const [listaCondicaoPagamentoCarregando, setListaCondicaoPagamentoCarregando] = useState(true);
    const [listaFormaPagamentoCarregando, setListaFormaPagamentoCarregando] = useState(true);
    const [listaFilialCarregando, setListaFilialCarregando] = useState(true);
    const [listaListaPrecoCarregando, setListaListaPrecoCarregando] = useState(true);
    const [listaUtilizacaoCarregando, setListaUtilizacaoCarregando] = useState(true);
    const [listaDepositoCarregando, setListaDepositoCarregando] = useState(false);
    const [listaParceiroNegociosCarregando, setListaParceiroNegociosCarregando] = useState(false);
    const [listaItemCarregando, setListaItemCarregando] = useState(false);
    const [copiarParaCarregando, setCopiarParaCarregando] = useState(false);
    const [criarNovoPedidoCarregando, setCriarNovoPedidoCarregando] = useState(false);
    const [listaLojaCarregando, setListaLojaCarregando] = useState(true);
    const [indexEditarCarregando, setIndexEditarCarregando] = useState(null);
    const [franqueado, setFranqueado] = useState(false);

    useEffect(() => {
        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");
        let SessionId;
        let listaVendedor;
        let listaCondicaoPagamento;
        let listaFormaPagamento;
        let listaFilial;
        let listaListaPreco;
        let listaDeposito;
        let listaUtilizacao;

        const vfranqueado = JSON.parse(credenciaisLogin)
        const franqueado = vfranqueado.franqueado
        setFranqueado(franqueado)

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

                                                fetch('/api/lista_preco?valorFranqueado=' + franqueado, {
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
                                                                listaUtilizacao = retorno;

                                                                setListaUtilizacao(retorno);
                                                                setListaUtilizacaoCarregando(false);

                                                                fetch('/api/calc_imposto_item', {
                                                                    headers: { SessionId },
                                                                    cache: 'no-store'
                                                                }).then(response => response.json())
                                                                    .then(retorno => {
                                                                        setListaCalcImpostoItem(retorno);

                                                                        fetch('/api/loja', {
                                                                            headers: { SessionId },
                                                                            cache: 'no-store'
                                                                        }).then(response => response.json())
                                                                            .then(retorno => {
                                                                                setListaLoja(retorno);
                                                                                setListaLojaCarregando(false);

                                                                                if (params.DocNum !== 'novo') {
                                                                                    fetch(`/api/pedido?CardCode=&CardName=&DocNum=${params.DocNum}&DocEntry=`, {
                                                                                        headers: { SessionId },
                                                                                        cache: 'no-store'
                                                                                    }).then(response => response.json())
                                                                                        .then(retorno => {
                                                                                            const pedido = retorno.value[0];

                                                                                            setPedido(pedido);
                                                                                            setListaDocumentLine(pedido.DocumentLines);

                                                                                            fetch(`/api/parceiro_negocio?CardCode=${pedido.CardCode}&CardName=&Password=`, {
                                                                                                headers: { SessionId },
                                                                                                cache: 'no-store'
                                                                                            }).then(response => response.json())
                                                                                                .then(retorno => {
                                                                                                    const parceiroNegocios = retorno.value[0];
                                                                                                    setParceiroNegocios(parceiroNegocios);
                                                                                                });

                                                                                            if (pedido?.DocumentAdditionalExpenses?.[0]?.LineTotal) {
                                                                                                setValorFrete(pedido.DocumentAdditionalExpenses[0].LineTotal);
                                                                                            }

                                                                                            for (const listaPreco of listaListaPreco) {
                                                                                                if (pedido.DocumentLines[0].U_LISTA == listaPreco.PriceListNo) {
                                                                                                    setListaPreco(listaPreco);
                                                                                                }
                                                                                            }

                                                                                            for (const utilizacao of listaUtilizacao) {
                                                                                                if (pedido.DocumentLines[0].Usage === utilizacao.ID) {
                                                                                                    setUtilizacao(utilizacao);
                                                                                                }
                                                                                            }

                                                                                            for (const vendedor of listaVendedor) {
                                                                                                if (vendedor.SalesEmployeeCode === pedido.SalesPersonCode) {
                                                                                                    setVendedor(vendedor);
                                                                                                }
                                                                                            }

                                                                                            for (const condicaoPagamento of listaCondicaoPagamento) {
                                                                                                if (condicaoPagamento.GroupNumber === pedido.PaymentGroupCode) {
                                                                                                    setCondicaoPagamento(condicaoPagamento);
                                                                                                }
                                                                                            }

                                                                                            for (const formaPagamento of listaFormaPagamento) {
                                                                                                if (formaPagamento.PaymentMethodCode === pedido.PaymentMethod) {
                                                                                                    setFormaPagamento(formaPagamento);
                                                                                                }
                                                                                            }

                                                                                            for (const filial of listaFilial) {
                                                                                                if (filial.BPLID === pedido.BPL_IDAssignedToInvoice) {
                                                                                                    setFilial(filial);
                                                                                                    listarDeposito(filial)
                                                                                                        .then(retorno => {
                                                                                                            listaDeposito = retorno

                                                                                                            for (const deposito of listaDeposito) {
                                                                                                                if (pedido.DocumentLines[0].WarehouseCode === deposito.WarehouseCode) {
                                                                                                                    setDeposito(deposito);
                                                                                                                }
                                                                                                            }
                                                                                                        });
                                                                                                }
                                                                                            }

                                                                                            calcularValorTotal(pedido.DocumentLines)
                                                                                        });
                                                                                }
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

    async function listarParceiroNegocios() {
        setListaParceiroNegociosCarregando(true);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        const responseParceiroNegocios = await fetch(`/api/parceiro_negocio?CardCode=${cardCode}&CardName=${cardName}&Password=${password}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoParceiroNegocios = await responseParceiroNegocios.json();

        setListaParceiroNegocios(retornoParceiroNegocios.value);
        setListaParceiroNegociosCarregando(false);
    }

    async function listarItem(pItemCode = itemCode, pItemName = itemName) {

        setListaItemCarregando(true);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        const responseItem = await fetch(`/api/item?ItemCode=${pItemCode}&ItemName=${pItemName}`, {
            headers: { SessionId },
            cache: 'no-store'
        });
        const retornoItem = await responseItem.json();

        setListaItem(retornoItem.value);
        setListaItemCarregando(false);

        return retornoItem.value;
    }

    function adicionarDocumentLine() {
        let vListaDocumentLine = [...listaDocumentLine];
        let vDocumentLine = { ...documentLine };

        setFormErrosItem({});
        setFormErros({});

        const formErrosItem = {};
        const formErros = {};

        if (!parceiroNegocios) formErros.parceiroNegocios = 'Parceiro de negócio obrigatório';
        if (!filial) formErros.filial = 'Filial obrigatória';
        if (!utilizacao) formErrosItem.utilizacao = 'Utilização obrigatória';
        if (!vDocumentLine.ItemCode) formErrosItem.ItemCode = 'Item obrigatório';
        if (!vDocumentLine.Quantity) formErrosItem.Quantity = 'Quantidade obrigatória';
        if (!listaPreco) formErrosItem.listaPreco = 'Lista de preço obrigatória';
        if (!deposito) formErrosItem.deposito = 'Depósito obrigatório';

        const temErro = Object.keys(formErrosItem).length > 0 || Object.keys(formErros).length > 0;

        if (temErro) {
            setFormErros(formErros);
            setFormErrosItem(formErrosItem);
            return;
        }

        if (vDocumentLine?.LineNum) {
            vListaDocumentLine = vListaDocumentLine.filter(documentLine => documentLine.LineNum !== vDocumentLine.LineNum);
            vListaDocumentLine = [...vListaDocumentLine, vDocumentLine];
            vListaDocumentLine = vListaDocumentLine.sort((a, b) => a.LineNum - b.LineNum);

            calcularValorTotal(vListaDocumentLine);

            setQuantidadeEstoque(0);
            setListaDocumentLine(vListaDocumentLine);
            setDocumentLine(null);
            setItem(null);

            return;
        }

        vDocumentLine.LineNum = vListaDocumentLine.length;
        vDocumentLine.U_LISTA = String(listaPreco.PriceListNo);
        vDocumentLine.WarehouseCode = deposito.WarehouseCode;
        vDocumentLine.Usage = utilizacao.ID;
        if (!vDocumentLine.DiscountPercent) vDocumentLine.DiscountPercent = 0;

        vListaDocumentLine = [...vListaDocumentLine, vDocumentLine];
        vListaDocumentLine = vListaDocumentLine.sort((a, b) => a.LineNum - b.LineNum);

        calcularValorTotal(vListaDocumentLine);

        setQuantidadeEstoque(0);
        setListaDocumentLine(vListaDocumentLine);
        setDocumentLine(null);
        setItem(null);
    }

    async function selecionarItem(item) {
        setItem(item);
        gerenciarQuantidadeEstoque(item, deposito);

        let documentLine = {};

        documentLine.UnitPrice = await calcularPrecoUnitario(documentLine, listaPreco, item);

        setDocumentLine({
            ...documentLine,
            ItemCode: item.ItemCode,
            ItemDescription: item.ItemName
        });
    }

    async function calcularPrecoUnitario(documentLine, listaPreco, item) {
        for (const itemPrice of item.ItemPrices) {
            if (listaPreco.PriceListNo === itemPrice.PriceList) {
                documentLine.UnitPrice = itemPrice.Price;
            }
        }

        let estadoDestino;

        for (const endereco of parceiroNegocios.BPAddresses) {
            if (endereco.AddressName === 'ENTREGA') {
                estadoDestino = endereco.State;
            }
        }

        const estadoOrigem = filial.State;

        let percentualImposto;

        for (const calcImpostoItem of listaCalcImpostoItem) {
            if (calcImpostoItem.U_ORIGEM === estadoOrigem && calcImpostoItem.U_DESTINO === estadoDestino) {
                percentualImposto = calcImpostoItem.U_PERC;
            }
        }

        return Number(documentLine.UnitPrice / percentualImposto).toFixed(2);
    }

    async function gerenciarUtilizacao(utilizacao) {
        const vListaDocumentLine = [...listaDocumentLine];

        for (const documentLine of vListaDocumentLine) {
            delete documentLine.BaseType;
            delete documentLine.BaseLine;
            delete documentLine.BaseEntry;

            documentLine.Usage = utilizacao.ID;
        }

        setListaDocumentLine(vListaDocumentLine);
    }

    async function gerenciarListaPreco(listaPreco) {
        const vListaDocumentLine = [...listaDocumentLine];

        if (documentLine?.ItemCode) {
            const vDocumentLine = { ...documentLine };

            vDocumentLine.UnitPrice = await calcularPrecoUnitario(vDocumentLine, listaPreco, item);

            if (vDocumentLine.Quantity) {
                const valorTotalSemDesconto = vDocumentLine.UnitPrice * vDocumentLine.Quantity;

                vDocumentLine.LineTotal = valorTotalSemDesconto;

                if (vDocumentLine.DiscountPercent) {
                    vDocumentLine.LineTotal = valorTotalSemDesconto - (valorTotalSemDesconto * (vDocumentLine.DiscountPercent / 100));
                }
            }

            setDocumentLine(vDocumentLine);
        }

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        for (const iDocumentLine of vListaDocumentLine) {
            delete iDocumentLine.BaseType;
            delete iDocumentLine.BaseLine;
            delete iDocumentLine.BaseEntry;

            iDocumentLine.U_LISTA = String(listaPreco.PriceListNo);

            const responseItem = await fetch(`/api/item?ItemCode=${iDocumentLine.ItemCode}&ItemName=`, {
                headers: { SessionId },
                cache: 'no-store'
            });
            const retornoItem = await responseItem.json();
            const item = retornoItem.value[0];

            iDocumentLine.UnitPrice = await calcularPrecoUnitario(iDocumentLine, listaPreco, item);

            const valorTotalSemDesconto = iDocumentLine.Quantity * iDocumentLine.UnitPrice;

            iDocumentLine.LineTotal = valorTotalSemDesconto - (valorTotalSemDesconto * (iDocumentLine.DiscountPercent / 100));
        }

        calcularValorTotal(vListaDocumentLine);

        setQuantidadeEstoque(0);

        setListaDocumentLine(vListaDocumentLine);
    }

    function removerDocumentLine(pDocumentLineIndex) {
        let vListaDocumentLine = [...listaDocumentLine];

        vListaDocumentLine = vListaDocumentLine.filter((value, index) => index !== pDocumentLineIndex);

        let numeroLinha = 1;

        for (const documentLine of vListaDocumentLine) {
            documentLine.LineNum = numeroLinha++;
        }

        calcularValorTotal(vListaDocumentLine);

        setListaDocumentLine(vListaDocumentLine);
    }

    async function listarDeposito(filial) {
        setListaDepositoCarregando(true);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        const responseDeposito = await fetch(`/api/deposito`, {
            headers: { SessionId },
            cache: 'no-store'
        })
        const retornoDeposito = await responseDeposito.json();
        setListaDeposito(retornoDeposito);
        setListaDepositoCarregando(false);

        return retornoDeposito;
    }

    function gerenciarQuantidadeEstoque(item, deposito) {
        if (!item || !deposito) return;

        for (const info of item.ItemWarehouseInfoCollection) {
            if (info.WarehouseCode === deposito.WarehouseCode) {
                setQuantidadeEstoque(info.InStock);
            }
        }
    }

    async function salvar() {
        setSalvarCarregando(true);
        setFormErros({});
        setFormErrosItem({});

        const vPedido = { ...pedido };
        vPedido.DocumentLines = [...listaDocumentLine];
        const vFilial = { ...filial };
        const estadoOrigem = vFilial.State;
        let estadoDestino;

        const erros = {};

        if (!parceiroNegocios) erros.parceiroNegocios = 'Parceiro de Negócio obrigatório';
        if (!vendedor) erros.vendedor = 'Vendedor obrigatório';
        if (!meioPagamento) erros.meioPagamento = 'Condição de Pagamento obrigatória';
        if (!formaPagamento) erros.formaPagamento = 'Forma de Pagamento obrigatória';
        if (!filial) erros.filial = 'Filial obrigatória';
        if (!pedido?.U_KITCARGA) erros.U_KITCARGA = 'Kit Carga obrigatório';
        if (!pedido?.U_Loja) erros.U_Loja = 'Loja obrigatória';

        const temErro = Object.keys(erros).length >= 1;

        if (temErro) {
            setSalvarCarregando(false);
            setFormErros(erros);
            return;
        }

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        for (const endereco of parceiroNegocios?.BPAddresses) {
            if (endereco.AddressName === 'ENTREGA') {
                estadoDestino = endereco.State;
            }
        }

        let numeroLinha = 1;

        for (const documentLine of vPedido.DocumentLines) {
            documentLine.LineNum = numeroLinha++;
            documentLine.SalesPersonCode = vPedido.SalesPersonCode;
            documentLine.U_ESTADO_ORIGEM = estadoOrigem;
            documentLine.U_ESTADO_DESTINO = estadoDestino;
        }

        if (valorFrete && valorFrete > 0) {
            if (!vPedido.DocumentAdditionalExpenses) {
                const despesaAdicional = {};
                despesaAdicional.LineNum = 1;
                despesaAdicional.ExpenseCode = 1;
                despesaAdicional.LineTotal = valorFrete;

                vPedido.DocumentAdditionalExpenses = [];
                vPedido.DocumentAdditionalExpenses.push(despesaAdicional);
            } else {
                for (const documentAdditionalExpense of vPedido.DocumentAdditionalExpenses) {
                    documentAdditionalExpense.LineTotal = valorFrete;
                }
            }
        }

        const response = await fetch('/api/pedido', {
            method: 'post',
            body: JSON.stringify(vPedido),
            headers: { SessionId }
        });
        const retorno = await response.json();

        if (retorno?.formErros) {
            setSalvarCarregando(false);
            setFormErros(retorno.formErros);
            return;
        }

        if (retorno?.error) {
            setSalvarCarregando(false);

            if (retorno.error.message.value === 'No matching records found (ODBC -2028)') {
                toastRef.current.show([
                    { severity: 'info', summary: 'Processo de Aprovação!', detail: 'Verifique se este pedido entrou em processo de aprovação!', sticky: true }
                ]);
                return;
            }

            toastRef.current.show([
                { severity: 'error', summary: 'Algo deu errado!', detail: retorno.error.message.value, sticky: true }
            ]);
            return;
        }

        toastRef.current.show([
            { severity: 'success', summary: 'Sucesso!', detail: 'Informações armazenadas com sucesso!' }
        ]);

        setPedido(retorno);
        setListaDocumentLine(retorno.DocumentLines);

        setSalvarCarregando(false);
    }

    function calcularValorTotal(listaDocumentLine) {
        let valorTotal = 0;

        for (const documentLine of listaDocumentLine) {
            valorTotal += documentLine.LineTotal;
        }

        setValorTotal(valorTotal);
    }

    async function copiarParaNotaFiscal() {
        setCopiarParaCarregando(true);

        const credenciaisLogin = JSON.parse(localStorage.getItem("CREDENCIAIS_LOGIN_FAST"));
        const { base } = credenciaisLogin;

        const responseLogin = await fetch("/api/login", {
            method: 'post',
            body: JSON.stringify(credenciaisLogin)
        });
        const retornoLogin = await responseLogin.json();

        const SessionId = retornoLogin.SessionId;

        const responseCopiarPedidoPedido = await fetch('/api/copiar_pedido_nota_fiscal', {
            method: 'post',
            headers: { SessionId },
            body: JSON.stringify({ pedido, base })
        });
        const retornoCopiarPedidoPedido = await responseCopiarPedidoPedido.json();

        if (retornoCopiarPedidoPedido?.error) {
            setCopiarParaCarregando(false);

            if (retornoCopiarPedidoPedido.error.message.value === 'No matching records found (ODBC -2028)') {
                toastRef.current.show([
                    { severity: 'info', summary: 'Processo de Aprovação!', detail: 'Verifique se este pedido entrou em processo de aprovação!', sticky: true }
                ]);
                return;
            }

            toastRef.current.show([
                { severity: 'error', summary: 'Algo deu errado!', detail: retornoCopiarPedidoPedido.error.message.value, sticky: true }
            ]);
            return;
        }

        window.open(`/sistema/notas-fiscais/${retornoCopiarPedidoPedido.DocNum}`);

        setCopiarParaCarregando(false);
    }

    function gerenciarQuantidadeDocumentLine(quantidade) {
        const vDocumentLine = { ...documentLine };

        vDocumentLine.Quantity = quantidade;
        vDocumentLine.LineTotal = quantidade * vDocumentLine.UnitPrice;

        if (vDocumentLine.DiscountPercent) {
            vDocumentLine.LineTotal = (vDocumentLine.Quantity * vDocumentLine.UnitPrice) - ((vDocumentLine.Quantity * vDocumentLine.UnitPrice) * (vDocumentLine.DiscountPercent / 100));
        }

        setDocumentLine(vDocumentLine);
    }

    function gerenciarPercentualDescontoDocumentLine(percentualDesconto) {
        const vDocumentLine = { ...documentLine };

        vDocumentLine.DiscountPercent = percentualDesconto;
        vDocumentLine.LineTotal = (vDocumentLine.Quantity * vDocumentLine.UnitPrice) - ((vDocumentLine.Quantity * vDocumentLine.UnitPrice) * (percentualDesconto / 100));

        setDocumentLine(vDocumentLine);
    }

    function gerenciarValorTotalDocumentLine(valorDesejado) {
        const vDocumentLine = { ...documentLine };

        vDocumentLine.LineTotal = valorDesejado;

        const valorTotal = vDocumentLine.Quantity * vDocumentLine.UnitPrice;

        vDocumentLine.DiscountPercent = 100 - ((valorDesejado * 100) / valorTotal);

        setDocumentLine(vDocumentLine);
    }

    async function criarNovoPedidoAPartirDeste(pParceiroNegocios) {
        setCriarNovoPedidoCarregando(true);

        const credenciaisLogin = localStorage.getItem('CREDENCIAIS_LOGIN_FAST');

        const responseLogin = await fetch('/api/login', {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();
        const SessionId = retornoLogin.SessionId;

        const vPedido = {
            CardCode: pParceiroNegocios.CardCode,
            SalesPersonCode: pedido.SalesPersonCode,
            PaymentGroupCode: pedido.PaymentGroupCode,
            PaymentMethod: pedido.PaymentMethod,
            BPL_IDAssignedToInvoice: pedido.BPL_IDAssignedToInvoice,
            BPLName: pedido.BPLName,
            U_chamadoSults: pedido.U_chamadoSults,
            U_KITCARGA: pedido.U_KITCARGA,
            U_Loja: pedido.U_Loja,
            U_PREVENDA: pedido.U_PREVENDA,
            DocumentLines: []
        }

        for (const documentLine of pedido.DocumentLines) {
            vPedido.DocumentLines.push({
                UnitPrice: documentLine.UnitPrice,
                ItemCode: documentLine.ItemCode,
                ItemDescription: documentLine.ItemDescription,
                Quantity: documentLine.Quantity,
                LineTotal: documentLine.LineTotal,
                LineNum: documentLine.LineNum,
                U_LISTA: documentLine.U_LISTA,
                WarehouseCode: documentLine.WarehouseCode,
                Usage: documentLine.Usage,
                DiscountPercent: documentLine.DiscountPercent,
                SalesPersonCode: documentLine.SalesPersonCode,
                U_ESTADO_ORIGEM: documentLine.U_ESTADO_ORIGEM,
                U_ESTADO_DESTINO: documentLine.U_ESTADO_DESTINO
            })
        }

        const response = await fetch('/api/pedido', {
            method: 'post',
            body: JSON.stringify(vPedido),
            headers: { SessionId }
        });
        const retorno = await response.json();

        if (retorno?.formErros) {
            setCriarNovoPedidoCarregando(false);
            setFormErros(retorno.formErros);
            return;
        }

        if (retorno?.error) {
            setCriarNovoPedidoCarregando(false);
            toastRef.current.show([
                { severity: 'error', summary: 'Algo deu errado!', detail: retorno.error.message.value, sticky: true }
            ]);
            return;
        }

        window.open(`/sistema/pedidos/${retorno.DocNum}`);

        setCriarNovoPedidoCarregando(false);
    }

    async function cancelar() {
        setCancelarCarregando(true);

        const credenciaisLogin = localStorage.getItem("CREDENCIAIS_LOGIN_FAST");

        const responseLogin = await fetch("/api/login", {
            method: 'post',
            body: credenciaisLogin
        });
        const retornoLogin = await responseLogin.json();

        const SessionId = retornoLogin.SessionId;

        const response = await fetch('/api/pedido/cancelar', {
            method: 'post',
            headers: { SessionId },
            body: JSON.stringify(pedido)
        });
        const retorno = await response.json();

        if (retorno?.error) {
            setCancelarCarregando(false);

            if (retorno.error.message.value === 'No matching records found (ODBC -2028)') {
                toastRef.current.show([
                    { severity: 'success', summary: 'Sucesso!', detail: 'Pedido cancelado com sucesso!' }
                ]);
                return;
            }

            toastRef.current.show({
                severity: 'error', summary: 'Algo deu errado!', detail: retorno.error.message.value, sticky: true
            });
            return;
        }

        toastRef.current.show([
            { severity: 'success', summary: 'Sucesso!', detail: 'Orçamento cancelado com sucesso!' }
        ]);

        setCancelarCarregando(false);
    }

    async function editarDocumentLine(documentLine, index) {
        setIndexEditarCarregando(index);
        const listaItem = await listarItem(documentLine.ItemCode);
        setItem(listaItem[0]);
        setDocumentLine(documentLine);
        setIndexEditarCarregando(null);
    }

    function cancelarEdicaoDocumentLine() {
        setQuantidadeEstoque(0);
        setDocumentLine(null);
        setItem(null);
    }

    return (
        <React.Fragment>
            <Toast ref={toastRef} />

            <Dialog
                style={{ width: '100%', margin: 20 }}
                visible={dialogParceiroNegociosNovoPedidoVisivel}
                onHide={() => setDialogParceiroNegociosNovoPedidoVisivel(false)}
                header="Selecione um parceiro de negócios para o novo pedido"
            >
                <React.Fragment>
                    <header style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h1>Parceiros de Negócios</h1>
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
                                <Button label="Listar" onClick={listarParceiroNegocios} loading={listaParceiroNegociosCarregando} />
                            </div>
                        </div>
                    </header>
                    <main style={{ paddingTop: 20 }}>
                        <DataTable
                            emptyMessage="Nenhum Parceiro de Negócio listado"
                            removableSort
                            value={listaParceiroNegocios}
                        >
                            <Column sortable header="Código" field="CardCode" />
                            <Column sortable header="Nome" field="CardName" />
                            <Column body={parceiroNegocios => <Button icon="pi pi-arrow-right" onClick={() => {
                                setDialogParceiroNegociosNovoPedidoVisivel(false);
                                criarNovoPedidoAPartirDeste(parceiroNegocios);
                            }} />} />
                        </DataTable>
                    </main>
                </React.Fragment>
            </Dialog>

            <Dialog
                style={{ width: '100%', margin: 20 }}
                visible={dialogParceiroNegociosVisivel}
                onHide={() => setDialogParceiroNegociosVisivel(false)}
            >
                <React.Fragment>
                    <header style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h1>Parceiros de Negócios</h1>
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
                                <Button label="Listar" onClick={listarParceiroNegocios} loading={listaParceiroNegociosCarregando} />
                            </div>
                        </div>
                    </header>
                    <main style={{ paddingTop: 20 }}>
                        <DataTable
                            emptyMessage="Nenhum Parceiro de Negócios listado"
                            removableSort
                            value={listaParceiroNegocios}
                        >
                            <Column sortable header="Código" field="CardCode" />
                            <Column sortable header="Nome" field="CardName" />
                            <Column sortable header="CPF/CNPJ" field="Password" />
                            <Column sortable header="Validado" field="U_VALIDADO" body={parceiroNegocios => parceiroNegocios.U_VALIDADO === 'S' ? 'Sim' : parceiroNegocios.U_VALIDADO === 'N' ? 'Não' : parceiroNegocios.U_VALIDADO === 'V' ? 'Validar' : ''} />
                            <Column body={parceiroNegocios => <Button icon="pi pi-arrow-right" onClick={() => {
                                setParceiroNegocios(parceiroNegocios);
                                if (parceiroNegocios?.GroupCode === 107 || parceiroNegocios?.GroupCode === 108) {
                                    setPedido({
                                        ...pedido,
                                        CardCode: parceiroNegocios?.CardCode,
                                        U_percentualRoy: parceiroNegocios?.U_Royalty,
                                        U_percentualFPP: parceiroNegocios?.U_FPP
                                    });
                                } else {
                                    setPedido({
                                        ...pedido,
                                        CardCode: parceiroNegocios?.CardCode
                                    });
                                }
                                setDialogParceiroNegociosVisivel(false);
                            }} />} />
                        </DataTable>
                    </main>
                </React.Fragment>
            </Dialog>

            <Dialog
                style={{ width: '100%', margin: 20 }}
                visible={dialogItemVisivel}
                onHide={() => setDialogItemVisivel(false)}
            >
                <React.Fragment>
                    <header style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h1>Itens</h1>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, border: '1px solid lightgray', borderRadius: 20, padding: 20 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 20 }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                    <label>Código</label>
                                    <InputText onChange={e => setItemCode(e.target.value)} value={itemCode} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                    <label>Nome</label>
                                    <InputText onChange={e => setItemName(e.target.value)} value={itemName} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button label="Listar" onClick={() => listarItem()} loading={listaItemCarregando} />
                            </div>
                        </div>
                    </header>
                    <main style={{ paddingTop: 20 }}>
                        <DataTable
                            emptyMessage="Nenhum item listado"
                            removableSort
                            value={listaItem}
                        >
                            <Column sortable header="Código" field="ItemCode" />
                            <Column sortable header="Nome" field="ItemName" />
                            <Column body={item => <Button icon="pi pi-arrow-right" onClick={() => {
                                selecionarItem(item);
                                setDialogItemVisivel(false);
                            }} />} />
                        </DataTable>
                    </main>
                </React.Fragment>
            </Dialog>

            <header style={{ padding: 20 }}>
                <h1>{!pedido?.DocNum ? 'Novo Pedido' : `Pedido ${pedido.DocNum}`}</h1>
                {pedido?.DocNum && <Button loading={criarNovoPedidoCarregando} className="p-button-link" label="Criar novo pedido à partir deste" style={{ paddingLeft: 0, paddingRight: 0 }} icon="pi pi-angle-right" iconPos="right" onClick={() => setDialogParceiroNegociosNovoPedidoVisivel(true)} />}
            </header>
            <main style={{ padding: 20, paddingTop: 0 }}>
                <form
                    style={{ width: '100%', display: 'flex', flexDirection: "column", gap: 20 }}
                    onSubmit={e => e.preventDefault()}
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, padding: 20, border: '1px solid lightgray', borderRadius: 20 }}>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Loja</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                disabled={listaLojaCarregando}
                                placeholder={listaLojaCarregando && "Carregando..."}
                                className={formErros?.U_Loja && 'p-invalid'}
                                onChange={(e) => {
                                    setPedido({
                                        ...pedido,
                                        U_Loja: e.value
                                    });
                                }}
                                value={pedido?.U_Loja}
                                options={listaLoja}
                                optionLabel="Name"
                                optionValue="Name"
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.U_Loja}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Parceiro de Negócios</label>
                            <div className="p-inputgroup">
                                <InputText disabled className={formErros.parceiroNegocios && 'p-invalid'} value={parceiroNegocios?.CardName} />
                                <Button disabled={pedido?.DocNum} icon="pi pi-search" onClick={() => setDialogParceiroNegociosVisivel(true)} />
                            </div>
                            <small style={{ color: 'red' }}>{formErros?.parceiroNegocios}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Vendedor</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                disabled={listaVendedorCarregando}
                                placeholder={listaVendedorCarregando && "Carregando..."}
                                className={formErros?.vendedor && 'p-invalid'}
                                onChange={(e) => {
                                    setVendedor(e.value);
                                    setPedido({
                                        ...pedido,
                                        SalesPersonCode: e.value.SalesEmployeeCode
                                    });
                                }}
                                value={vendedor}
                                options={listaVendedor}
                                optionLabel="SalesEmployeeName"
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.vendedor}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Condição de Pagamento</label>
                            <Dropdown
                                disabled={listaCondicaoPagamentoCarregando}
                                placeholder={listaCondicaoPagamentoCarregando && "Carregando..."}
                                className={formErros?.meioPagamento && 'p-invalid'}
                                onChange={(e) => {
                                    setCondicaoPagamento(e.value);
                                    setPedido({
                                        ...pedido,
                                        PaymentGroupCode: e.value.GroupNumber
                                    });
                                }}
                                value={meioPagamento}
                                options={listaCondicaoPagamento}
                                optionLabel="PaymentTermsGroupName"
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.meioPagamento}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Forma de Pagamento</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                disabled={listaFormaPagamentoCarregando}
                                placeholder={listaFormaPagamentoCarregando && "Carregando..."}
                                className={formErros?.formaPagamento && 'p-invalid'}
                                onChange={(e) => {
                                    setFormaPagamento(e.value);
                                    setPedido({
                                        ...pedido,
                                        PaymentMethod: e.value.PaymentMethodCode
                                    });
                                }}
                                options={listaFormaPagamento}
                                optionLabel="Description"
                                value={formaPagamento}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.formaPagamento}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Filial</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                disabled={listaFilialCarregando}
                                placeholder={listaFilialCarregando && "Carregando..."}
                                className={formErros?.filial && 'p-invalid'}
                                onChange={async (e) => {
                                    setFilial(e.value);
                                    setPedido({
                                        ...pedido,
                                        BPL_IDAssignedToInvoice: e.value?.BPLID,
                                        BPLName: e.value?.BPLName
                                    });
                                    setDeposito(null);
                                    setQuantidadeEstoque(0);
                                    listarDeposito(e.value);
                                }}
                                options={listaFilial}
                                optionLabel="BPLName"
                                value={filial}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.filial}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Número de chamado</label>
                            <InputText className={formErros?.U_chamadoSults && 'p-invalid'} onChange={e => setPedido({ ...pedido, U_chamadoSults: e.target.value })} value={pedido?.U_chamadoSults} />
                            <small style={{ color: 'red' }}>{formErros?.U_chamadoSults}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Percentual Roy</label>
                            <InputText disabled={!pedido?.U_percentualRoy} onChange={e => setPedido({ ...pedido, U_percentualRoy: e.target.value })} value={pedido?.U_percentualRoy} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Percentual FPP</label>
                            <InputText disabled={!pedido?.U_percentualFPP} onChange={e => setPedido({ ...pedido, U_percentualFPP: e.target.value })} value={pedido?.U_percentualFPP} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Kit Carga</label>
                            <Dropdown
                                className={formErros?.U_KITCARGA && 'p-invalid'}
                                showClear
                                onChange={(e) => setPedido({ ...pedido, U_KITCARGA: e.value })}
                                options={[{ label: "Sim", value: 'S' }, { label: "Não", value: 'N' },]}
                                value={pedido?.U_KITCARGA}
                            />
                            <small style={{ color: 'red' }}>{formErros?.U_KITCARGA}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Lista de preço</label>
                            <Dropdown
                                disabled={listaListaPrecoCarregando}
                                placeholder={listaListaPrecoCarregando && "Carregando..."}
                                className={formErrosItem?.listaPreco && 'p-invalid'}
                                onChange={(e) => {
                                    setListaPreco(e.value);
                                    setDocumentLine({
                                        ...documentLine,
                                        U_LISTA: String(e.value?.PriceListNo)
                                    });
                                    gerenciarListaPreco(e.value);
                                }}
                                options={listaListaPreco}
                                optionLabel="PriceListName"
                                value={listaPreco}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErrosItem?.listaPreco}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Depósito</label>
                            <Dropdown
                                disabled={listaDepositoCarregando}
                                placeholder={listaDepositoCarregando && "Carregando..."}
                                className={formErrosItem?.deposito && 'p-invalid'}
                                onChange={(e) => {
                                    setDeposito(e.value);
                                    gerenciarQuantidadeEstoque(item, e.value);
                                }}
                                options={listaDeposito}
                                optionLabel="WarehouseName"
                                value={deposito}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErrosItem?.deposito}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Utilização</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                disabled={listaUtilizacaoCarregando}
                                placeholder={listaUtilizacaoCarregando && "Carregando..."}
                                className={formErrosItem?.utilizacao && 'p-invalid'}
                                onChange={(e) => {
                                    setUtilizacao(e.value);
                                    gerenciarUtilizacao(e.value);
                                }}
                                options={listaUtilizacao}
                                optionLabel="Description"
                                value={utilizacao}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErrosItem?.utilizacao}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Pré-venda</label>
                            <Dropdown
                                style={{ maxWidth: '30vw' }}
                                className={formErros?.U_PREVENDA && 'p-invalid'}
                                onChange={(e) => {
                                    setPedido({
                                        ...pedido,
                                        U_PREVENDA: e.value
                                    });
                                }}
                                options={[
                                    { label: 'Não', value: 'N' },
                                    { label: 'Interno (Google)', value: 'I' },
                                    { label: 'Piperun', value: 'P' },
                                ]}
                                value={pedido?.U_PREVENDA}
                                filter
                                showClear
                                showFilterClear
                            />
                            <small style={{ color: 'red' }}>{formErros?.U_PREVENDA}</small>
                        </div>
                        <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                            <label>Observação</label>
                            <InputText onChange={e => setPedido({ ...pedido, Comments: e.target.value })} value={pedido?.Comments} />
                        </div>
                    </div>

                    <DataTable
                        header={() => (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, fontWeight: 'normal' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr', gap: 20 }}>
                                    <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                                        <label>Item</label>
                                        <div className="p-inputgroup">
                                            <InputText disabled className={formErrosItem.ItemCode && "p-invalid"} value={item?.ItemName || ''} />
                                            <Button icon="pi pi-search" onClick={() => setDialogItemVisivel(true)} disabled={!listaPreco || !deposito || !parceiroNegocios} />
                                        </div>
                                        <small style={{ color: 'red' }}>{formErrosItem.ItemCode}</small>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                                        <label>Preço Unitário</label>
                                        <InputNumber mode="currency" currency="BRL" disabled value={documentLine?.UnitPrice} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                                        <label>Quantidade Depósito</label>
                                        <InputText disabled value={quantidadeEstoque} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                        <label>Quantidade</label>
                                        <InputNumber disabled={!item} className={formErrosItem?.Quantity && 'p-invalid'} onChange={e => gerenciarQuantidadeDocumentLine(e.value)} value={documentLine?.Quantity} />
                                        <small style={{ color: 'red' }}>{formErrosItem?.Quantity}</small>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                                        <label>Desconto (%)</label>
                                        <InputNumber maxFractionDigits={2} disabled={!item || !documentLine?.Quantity} onChange={(e) => gerenciarPercentualDescontoDocumentLine(e.value)} value={documentLine?.DiscountPercent} />
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: "column", gap: 5 }}>
                                        <label>Valor Total</label>
                                        <InputNumber disabled={!item || !documentLine?.Quantity} mode="currency" currency="BRL" onChange={e => gerenciarValorTotalDocumentLine(e.value)} value={documentLine?.LineTotal}
                                        />
                                    </div>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    {(documentLine?.LineNum || documentLine?.LineNum === 0) ? (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                                            <Button label="Cancelar" onClick={cancelarEdicaoDocumentLine} type="button" severity="danger" className="p-button-outlined" />
                                            <Button label="Alterar" onClick={adicionarDocumentLine} type="button" />
                                        </div>
                                    ) : (
                                        <Button label="Adicionar" onClick={adicionarDocumentLine} type="button" />
                                    )}
                                </div>
                            </div>
                        )}
                        emptyMessage="Nenhum item adicionado"
                        value={listaDocumentLine}
                    >
                        <Column header="Código" field="ItemCode" />
                        <Column header="Nome" field="ItemDescription" />
                        <Column header="Preço Unitário" field="UnitPrice" />
                        <Column header="Quantidade" field="Quantity" />
                        <Column header="Desconto (%)" field="DiscountPercent" body={documentLine => Number(documentLine.DiscountPercent).toFixed(2)} />
                        <Column header="Total" field="LineTotal" body={documentLine => formatarValor(documentLine.LineTotal)} />
                        <Column header="" body={(documentLine, { rowIndex }) => (
                            <div style={{ display: 'flex', gap: 20 }}>
                                <Button icon="pi pi-pencil" type="button" onClick={() => editarDocumentLine(documentLine, rowIndex)} loading={indexEditarCarregando === rowIndex} />
                                <Button icon="pi pi-trash" type="button" onClick={() => removerDocumentLine(rowIndex)} />
                            </div>
                        )} />
                    </DataTable>

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <p>Valor Mercadoria: {formatarValor(valorTotal)}</p>
                    </div>

                    <div style={{ height: 1, backgroundColor: 'lightgray' }}></div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-end' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <label>Frete</label>
                            <InputNumber
                                mode="currency"
                                currency="BRL"
                                onChange={e => setValorFrete(e.value)}
                                value={valorFrete} />
                        </div>

                        <p>Valor Total: {formatarValor((valorTotal) + (valorFrete || 0))}</p>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            {pedido?.DocNum && (
                                <Button loading={cancelarCarregando} label="Cancelar" type="button" severity="danger" outlined onClick={cancelar} />
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: 20 }}>
                            {pedido?.DocNum && (
                                <React.Fragment>
                                    <Button label="Copiar para nota fiscal" type="button" severity="secondary" outlined onClick={copiarParaNotaFiscal} loading={copiarParaCarregando} />
                                    <Button label="Imprimir pedido" type="button" severity="secondary" outlined onClick={() => window.open(`/impressao-pedido/${pedido.DocNum}`)} />
                                </React.Fragment>
                            )}
                            <Button label="Salvar" type="button" loading={salvarCarregando} onClick={salvar} />
                        </div>
                    </div>
                </form>
            </main>
        </React.Fragment>
    )
}