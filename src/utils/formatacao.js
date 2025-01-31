export function formatarValor(valor) {
    return Intl.NumberFormat('pt-br', {
        style: 'currency', currency: 'BRL', minimumFractionDigits: 2
    }).format(valor);
}

export function formatarCPFCNPJ(cpfCnpj) {
    if (cpfCnpj.length > 14) {
        return cpfCnpj.replace(/\D/g, '')
            .replace(/(\d{2})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})/, '$1/$2')
            .replace(/(\d{4})(\d{1,2})/, '$1-$2')
            .replace(/(-\d{2})\d+?$/, '$1');
    }

    return cpfCnpj.replace(/\D/g, '')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})/, '$1-$2');
}

export function formatarData(pData) {
    const data = new Date(pData);
    return new Intl.DateTimeFormat('pt-BR', {timeZone: 'UTC'}).format(data);
}
