export function validarCPFCNPJ(cpfCnpj) {
    if(cpfCnpj.length !== 14 && cpfCnpj.length !== 18) {
        return false
    }

    return true;
}