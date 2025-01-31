import Image from "next/image";
import lojaFast from '@/../public/loja-fast.jpg';

export default function BoasVindas() {
    return (
        <main style={{ height: 'var(--full-main-height)', backgroundColor: 'black', position: 'relative', overflow: 'hidden' }}>
            <div style={{ padding: 20, position: 'absolute', zIndex: 99 }}>
                <h1 style={{ color: 'white' }}>Bem vindo!</h1>
            </div>
            <Image src={lojaFast} style={{ width: '100%', height: '100vh', objectFit: "cover", opacity: .5, position: 'absolute' }} />
        </main>
    )
}