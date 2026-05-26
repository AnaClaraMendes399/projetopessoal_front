// ============================================
// CONFIGURAÇÃO
// ============================================
const API_URL = "https://projetopessoal-xi.vercel.app/generate";

let modoAtual = "ajudar";

const conteudoCard = document.getElementById('conteudo-card');
const resultadoContainer = document.getElementById('resultado-container');
const errorContainer = document.getElementById('error-message');
const btnModoAjudar = document.getElementById('btn-modo-ajudar');
const btnModoCorrigir = document.getElementById('btn-modo-corrigir');
const btnModoAmbos = document.getElementById('btn-modo-ambos');

let autoSaveInterval = null;

// ============================================
// FUNÇÕES DE HISTÓRICO (localStorage)
// ============================================

function salvarRascunho() {
    const modo = modoAtual;
    const genero = document.getElementById('genero-select')?.value || "dissertacao_argumentativa";
    let mensagem = '', redacao = '';
    
    if (modo === 'ajudar') {
        mensagem = document.getElementById('mensagem-input')?.value || '';
    } else if (modo === 'corrigir') {
        redacao = document.getElementById('redacao-input')?.value || '';
    } else if (modo === 'ambos') {
        mensagem = document.getElementById('mensagem-input')?.value || '';
        redacao = document.getElementById('redacao-input')?.value || '';
    }
    
    const rascunho = {
        modo,
        genero,
        mensagem,
        redacao,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('writewise_rascunho', JSON.stringify(rascunho));
}

function carregarRascunho() {
    const salvo = localStorage.getItem('writewise_rascunho');
    if (!salvo) return;
    
    try {
        const rascunho = JSON.parse(salvo);
        
        // Pergunta se quer restaurar
        const deveRestaurar = confirm(`Você tem um rascunho de ${new Date(rascunho.timestamp).toLocaleString()}. Deseja restaurar?`);
        
        if (!deveRestaurar) {
            localStorage.removeItem('writewise_rascunho');
            return;
        }
        
        // Restaura modo
        if (rascunho.modo && rascunho.modo !== modoAtual) {
            carregarModo(rascunho.modo);
        }
        
        // Restaura gênero
        const generoSelect = document.getElementById('genero-select');
        if (generoSelect && rascunho.genero) {
            generoSelect.value = rascunho.genero;
        }
        
        // Aguarda o DOM ser renderizado antes de preencher
        setTimeout(() => {
            if (rascunho.modo === 'ajudar' && rascunho.mensagem) {
                const input = document.getElementById('mensagem-input');
                if (input) input.value = rascunho.mensagem;
            } else if (rascunho.modo === 'corrigir' && rascunho.redacao) {
                const input = document.getElementById('redacao-input');
                if (input) input.value = rascunho.redacao;
            } else if (rascunho.modo === 'ambos') {
                if (rascunho.mensagem) {
                    const msgInput = document.getElementById('mensagem-input');
                    if (msgInput) msgInput.value = rascunho.mensagem;
                }
                if (rascunho.redacao) {
                    const redInput = document.getElementById('redacao-input');
                    if (redInput) redInput.value = rascunho.redacao;
                }
            }
            
            // Mostra aviso que restaurou
            mostrarNotificacao('Rascunho restaurado com sucesso!', 'info');
        }, 100);
        
    } catch (e) {
        console.error('Erro ao restaurar rascunho:', e);
    }
}

function limparRascunho() {
    localStorage.removeItem('writewise_rascunho');
}

function mostrarNotificacao(mensagem, tipo = 'info') {
    // Remove notificação existente
    const notifExistente = document.querySelector('.custom-notification');
    if (notifExistente) notifExistente.remove();
    
    const notif = document.createElement('div');
    notif.className = `custom-notification ${tipo}`;
    notif.innerHTML = `<i class="fas ${tipo === 'info' ? 'fa-info-circle' : 'fa-check-circle'}"></i> ${mensagem}`;
    notif.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${tipo === 'info' ? '#2d2620' : '#6a9e78'};
        color: white;
        padding: 12px 20px;
        border-radius: 12px;
        font-size: 0.85rem;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    document.body.appendChild(notif);
    
    setTimeout(() => notif.remove(), 3000);
}

function iniciarAutoSave() {
    if (autoSaveInterval) clearInterval(autoSaveInterval);
    autoSaveInterval = setInterval(() => {
        const temConteudo = () => {
            if (modoAtual === 'ajudar') {
                const msg = document.getElementById('mensagem-input')?.value;
                return msg && msg.trim().length > 0;
            }
            if (modoAtual === 'corrigir') {
                const red = document.getElementById('redacao-input')?.value;
                return red && red.trim().length > 0;
            }
            if (modoAtual === 'ambos') {
                const msg = document.getElementById('mensagem-input')?.value;
                const red = document.getElementById('redacao-input')?.value;
                return (msg && msg.trim().length > 0) || (red && red.trim().length > 0);
            }
            return false;
        };
        
        if (temConteudo()) {
            salvarRascunho();
        }
    }, 30000); // Salva a cada 30 segundos
}

// ============================================
// INICIALIZAÇÃO
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    configurarModos();
    carregarModo('ajudar');
    carregarRascunho();
    iniciarAutoSave();
    
    // Salva antes de fechar a página
    window.addEventListener('beforeunload', () => {
        salvarRascunho();
    });
});

function configurarModos() {
    btnModoAjudar.addEventListener('click', () => carregarModo('ajudar'));
    btnModoCorrigir.addEventListener('click', () => carregarModo('corrigir'));
    btnModoAmbos.addEventListener('click', () => carregarModo('ambos'));
}

function carregarModo(modo) {
    modoAtual = modo;
    
    [btnModoAjudar, btnModoCorrigir, btnModoAmbos].forEach(btn => {
        btn.classList.remove('active');
    });
    
    if (modo === 'ajudar') btnModoAjudar.classList.add('active');
    if (modo === 'corrigir') btnModoCorrigir.classList.add('active');
    if (modo === 'ambos') btnModoAmbos.classList.add('active');
    
    resultadoContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');
    
    if (modo === 'ajudar') renderizarFormAjudar();
    if (modo === 'corrigir') renderizarFormCorrigir();
    if (modo === 'ambos') renderizarFormAmbos();
}

// ============================================
// RENDERIZAÇÃO DOS FORMULÁRIOS
// ============================================

function renderizarFormAjudar() {
    conteudoCard.innerHTML = `
        <div class="animate-fade-in">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <h2 class="form-title"><i class="fas fa-lightbulb"></i> Me ajude a criar minha redação</h2>
                <button id="btn-limpar-rascunho" class="btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.75rem;">
                    <i class="fas fa-trash-alt"></i> Limpar rascunho
                </button>
            </div>
            <p class="form-description">Diga o tema ou assunto que você quer escrever.</p>
            <div class="form-group">
                <label class="form-label"><i class="fas fa-comment"></i> O que você quer escrever?</label>
                <textarea id="mensagem-input" rows="4" class="form-textarea" placeholder="Ex: tecnologia nas escolas, meio ambiente..."></textarea>
            </div>
            <div class="button-group" style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <button id="btn-enviar" class="btn-primary"><i class="fas fa-magic"></i> Gerar estrutura</button>
                <button id="btn-limpar" class="btn-secondary"><i class="fas fa-eraser"></i> Limpar campos</button>
            </div>
        </div>
    `;
    
    document.getElementById('btn-enviar').addEventListener('click', () => enviarRequisicao());
    document.getElementById('btn-limpar').addEventListener('click', () => {
        document.getElementById('mensagem-input').value = '';
        limparRascunho();
        mostrarNotificacao('Rascunho limpo!', 'info');
    });
    
    const btnLimparRasc = document.getElementById('btn-limpar-rascunho');
    if (btnLimparRasc) {
        btnLimparRasc.addEventListener('click', () => {
            if (confirm('Tem certeza que quer apagar todo o rascunho salvo?')) {
                limparRascunho();
                document.getElementById('mensagem-input').value = '';
                mostrarNotificacao('Rascunho apagado!', 'info');
            }
        });
    }
    
    // Adiciona evento de salvar ao digitar
    const textarea = document.getElementById('mensagem-input');
    if (textarea) {
        textarea.addEventListener('input', () => salvarRascunho());
    }
}

function renderizarFormCorrigir() {
    conteudoCard.innerHTML = `
        <div class="animate-fade-in">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <h2 class="form-title"><i class="fas fa-check-double"></i> Corrigir minha redação</h2>
                <button id="btn-limpar-rascunho" class="btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.75rem;">
                    <i class="fas fa-trash-alt"></i> Limpar rascunho
                </button>
            </div>
            <p class="form-description">Cole sua redação aqui.</p>
            <div class="form-group">
                <label class="form-label"><i class="fas fa-file-alt"></i> Sua redação</label>
                <textarea id="redacao-input" rows="12" class="form-textarea" placeholder="Cole sua redação aqui... (mínimo 30 palavras)"></textarea>
                <div id="contador-palavras" style="font-size: 0.7rem; color: #9e8e84; margin-top: 0.5rem; text-align: right;"></div>
            </div>
            <div class="button-group" style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <button id="btn-enviar" class="btn-primary"><i class="fas fa-chart-line"></i> Corrigir redação</button>
                <button id="btn-limpar" class="btn-secondary"><i class="fas fa-eraser"></i> Limpar campos</button>
            </div>
        </div>
    `;
    
    document.getElementById('btn-enviar').addEventListener('click', () => enviarRequisicao());
    document.getElementById('btn-limpar').addEventListener('click', () => {
        document.getElementById('redacao-input').value = '';
        limparRascunho();
        atualizarContadorPalavras();
        mostrarNotificacao('Campos limpos!', 'info');
    });
    
    const btnLimparRasc = document.getElementById('btn-limpar-rascunho');
    if (btnLimparRasc) {
        btnLimparRasc.addEventListener('click', () => {
            if (confirm('Tem certeza que quer apagar todo o rascunho salvo?')) {
                limparRascunho();
                document.getElementById('redacao-input').value = '';
                atualizarContadorPalavras();
                mostrarNotificacao('Rascunho apagado!', 'info');
            }
        });
    }
    
    const textarea = document.getElementById('redacao-input');
    if (textarea) {
        textarea.addEventListener('input', () => {
            salvarRascunho();
            atualizarContadorPalavras();
        });
    }
    atualizarContadorPalavras();
}

function atualizarContadorPalavras() {
    const textarea = document.getElementById('redacao-input');
    const contador = document.getElementById('contador-palavras');
    if (textarea && contador) {
        const palavras = textarea.value.trim().split(/\s+/).filter(p => p.length > 0).length;
        const cor = palavras >= 30 ? '#6a9e78' : '#e09060';
        contador.innerHTML = `<i class="fas fa-keyboard"></i> ${palavras} palavras ${palavras < 30 ? '(mínimo 30)' : '✅'}`;
        contador.style.color = cor;
    }
}

function renderizarFormAmbos() {
    conteudoCard.innerHTML = `
        <div class="animate-fade-in">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <h2 class="form-title"><i class="fas fa-star"></i> Fluxo Completo (Ajuda + Correção)</h2>
                <button id="btn-limpar-rascunho" class="btn-secondary" style="padding: 0.5rem 1rem; font-size: 0.75rem;">
                    <i class="fas fa-trash-alt"></i> Limpar rascunho
                </button>
            </div>
            <p class="form-description">Primeiro diga o tema. Depois escreva sua redação.</p>
            <div class="form-group">
                <label class="form-label"><i class="fas fa-comment"></i> Qual tema você quer escrever?</label>
                <textarea id="mensagem-input" rows="3" class="form-textarea" placeholder="Ex: Desafios da saúde pública..."></textarea>
            </div>
            <div class="form-group">
                <label class="form-label"><i class="fas fa-file-alt"></i> Sua redação</label>
                <textarea id="redacao-input" rows="8" class="form-textarea" placeholder="Escreva sua redação aqui..."></textarea>
                <div id="contador-palavras" style="font-size: 0.7rem; color: #9e8e84; margin-top: 0.5rem; text-align: right;"></div>
            </div>
            <div class="button-group" style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <button id="btn-enviar" class="btn-primary"><i class="fas fa-sync-alt"></i> Enviar</button>
                <button id="btn-limpar" class="btn-secondary"><i class="fas fa-eraser"></i> Limpar campos</button>
            </div>
        </div>
    `;
    
    document.getElementById('btn-enviar').addEventListener('click', () => enviarRequisicao());
    document.getElementById('btn-limpar').addEventListener('click', () => {
        document.getElementById('mensagem-input').value = '';
        document.getElementById('redacao-input').value = '';
        limparRascunho();
        atualizarContadorPalavras();
        mostrarNotificacao('Campos limpos!', 'info');
    });
    
    const btnLimparRasc = document.getElementById('btn-limpar-rascunho');
    if (btnLimparRasc) {
        btnLimparRasc.addEventListener('click', () => {
            if (confirm('Tem certeza que quer apagar todo o rascunho salvo?')) {
                limparRascunho();
                document.getElementById('mensagem-input').value = '';
                document.getElementById('redacao-input').value = '';
                atualizarContadorPalavras();
                mostrarNotificacao('Rascunho apagado!', 'info');
            }
        });
    }
    
    const msgInput = document.getElementById('mensagem-input');
    const redInput = document.getElementById('redacao-input');
    
    if (msgInput) msgInput.addEventListener('input', () => salvarRascunho());
    if (redInput) {
        redInput.addEventListener('input', () => {
            salvarRascunho();
            atualizarContadorPalavras();
        });
    }
    atualizarContadorPalavras();
}

// ============================================
// ENVIAR REQUISIÇÃO
// ============================================

async function enviarRequisicao() {
    const generoSelect = document.getElementById('genero-select');
    const genero = generoSelect ? generoSelect.value : "dissertacao_argumentativa";
    
    let payload = {};
    let mensagem = '';
    let redacao = '';
    
    if (modoAtual === 'ajudar') {
        mensagem = document.getElementById('mensagem-input')?.value.trim() || '';
        if (!mensagem) {
            mostrarErro('Digite o tema que você quer escrever');
            return;
        }
        payload = { genero, mensagem };
    }
    
    if (modoAtual === 'corrigir') {
        redacao = document.getElementById('redacao-input')?.value.trim() || '';
        const palavras = redacao.split(/\s+/).filter(p => p.length > 0).length;
        if (!redacao || palavras < 30) {
            mostrarErro(`Redação com pelo menos 30 palavras. Você tem ${palavras} palavras.`);
            return;
        }
        payload = { genero, redacao };
    }
    
    if (modoAtual === 'ambos') {
        mensagem = document.getElementById('mensagem-input')?.value.trim() || '';
        redacao = document.getElementById('redacao-input')?.value.trim() || '';
        if (!mensagem) {
            mostrarErro('Digite o tema');
            return;
        }
        payload = { genero, mensagem, redacao };
    }
    
    const btnEnviar = document.getElementById('btn-enviar');
    const textoOriginal = btnEnviar.innerHTML;
    btnEnviar.innerHTML = '<div class="spinner"></div> Processando...';
    btnEnviar.disabled = true;
    
    resultadoContainer.classList.add('hidden');
    errorContainer.classList.add('hidden');
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (data.status === 'success') {
            exibirResultado(data.dados_resposta, genero);
            // Limpa rascunho após envio bem sucedido
            limparRascunho();
        } else if (data.status === 'recusado') {
            mostrarErro(data.mensagem);
        } else {
            mostrarErro(data.message || 'Erro ao processar');
        }
    } catch (error) {
        mostrarErro('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
    } finally {
        btnEnviar.innerHTML = textoOriginal;
        btnEnviar.disabled = false;
    }
}

// ============================================
// EXIBIÇÃO DOS RESULTADOS
// ============================================

function exibirResultado(resposta, genero) {
    if (!resposta) {
        mostrarErro('Resposta vazia da IA. Tente novamente.');
        return;
    }
    
    const modo = resposta.modo;
    let html = '';
    
    if (modo === 'ajudar') {
        html = gerarHtmlAjuda(resposta);
    } else if (modo === 'corrigir') {
        html = gerarHtmlCorrecao(resposta, genero);
    } else {
        html = gerarHtmlAmbos(resposta, genero);
    }
    
    resultadoContainer.innerHTML = html;
    resultadoContainer.classList.remove('hidden');
    resultadoContainer.scrollIntoView({ behavior: 'smooth' });
}

function gerarHtmlAjuda(resposta) {
    const esqueleto = resposta.esqueleto_redacao || {};
    return `
        <div class="animate-fade-in">
            <h2 class="result-title"><i class="fas fa-lightbulb"></i> ${resposta.tema_sugerido || 'Tema sugerido'}</h2>
            <div class="result-badge" style="display: inline-block; background: #f0ece6; padding: 0.3rem 1rem; border-radius: 99px; font-size: 0.7rem; margin-bottom: 1rem;">${resposta.eixo_tematico || 'Eixo temático'}</div>
            
            <div class="result-section">
                <h3><i class="fas fa-sitemap"></i> Estrutura sugerida</h3>
                <div class="estrutura-item" style="background: #f7f4f0; border-radius: 12px; padding: 1rem; margin-bottom: 0.75rem;"><strong>📌 Introdução:</strong><p style="margin-top: 0.5rem;">${esqueleto.introducao || 'Não disponível'}</p></div>
                <div class="estrutura-item" style="background: #f7f4f0; border-radius: 12px; padding: 1rem; margin-bottom: 0.75rem;"><strong>📌 Desenvolvimento 1:</strong><p style="margin-top: 0.5rem;">${esqueleto.desenvolvimento_1 || 'Não disponível'}</p></div>
                <div class="estrutura-item" style="background: #f7f4f0; border-radius: 12px; padding: 1rem; margin-bottom: 0.75rem;"><strong>📌 Desenvolvimento 2:</strong><p style="margin-top: 0.5rem;">${esqueleto.desenvolvimento_2 || 'Não disponível'}</p></div>
                <div class="estrutura-item" style="background: #f7f4f0; border-radius: 12px; padding: 1rem;"><strong>📌 Conclusão:</strong><p style="margin-top: 0.5rem;">${esqueleto.conclusao || 'Não disponível'}</p></div>
            </div>
            
            <div class="result-section">
                <h3><i class="fas fa-list-check"></i> Dicas de escrita</h3>
                <ul style="list-style: none; padding-left: 0;">${(resposta.dicas_escrita || []).map(d => `<li style="margin-bottom: 0.5rem;"><i class="fas fa-feather-alt" style="color: #e07090; margin-right: 0.5rem;"></i>${d}</li>`).join('')}</ul>
            </div>
            
            <div class="result-section">
                <h3><i class="fas fa-book"></i> Repertório sugerido</h3>
                <ul style="list-style: none; padding-left: 0;">${(resposta.repertorio_sugerido || []).map(r => `<li style="margin-bottom: 0.5rem;"><i class="fas fa-quote-right" style="color: #6a9e78; margin-right: 0.5rem;"></i>${r}</li>`).join('')}</ul>
            </div>
        </div>
    `;
}

function gerarHtmlCorrecao(resposta, genero) {
    const notasEnem = resposta.notas_competencia || {};
    const notasGen = resposta.notas_genericas || {};
    
    let notasHtml = '';
    
    if (Object.keys(notasEnem).length > 0 && notasEnem.nota_total !== undefined) {
        const total = notasEnem.nota_total || 0;
        const cor = total >= 800 ? 'verde' : (total >= 600 ? 'laranja' : 'vermelho');
        const corClass = cor === 'verde' ? '#6a9e78' : (cor === 'laranja' ? '#e09060' : '#e07090');
        notasHtml = `
            <div class="nota-total" style="text-align: center; margin-bottom: 2rem; padding: 1.5rem; background: linear-gradient(135deg, #f8f4f0, #f0ece6); border-radius: 20px;">
                <span class="valor" style="font-family: 'Fraunces', serif; font-size: 4rem; font-weight: 500; color: ${corClass};">${total}</span>
                <span class="max" style="font-size: 1.5rem; color: #9e8e84;">/1000</span>
                <p style="margin-top: 0.5rem; color: #6b5d54;">Nota ENEM</p>
            </div>
            <div class="notas-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #fff0f4; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasEnem.c1_norma_culta || 0}</div><div class="nota-label" style="font-size: 0.7rem;">C1 - Norma Culta</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f0f6ff; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasEnem.c2_compreensao_tema || 0}</div><div class="nota-label" style="font-size: 0.7rem;">C2 - Tema</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f0fff4; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasEnem.c3_argumentacao || 0}</div><div class="nota-label" style="font-size: 0.7rem;">C3 - Argumentação</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f8f0ff; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasEnem.c4_linguagem || 0}</div><div class="nota-label" style="font-size: 0.7rem;">C4 - Linguagem</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #fff8f0; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasEnem.c5_proposta_intervencao || 0}</div><div class="nota-label" style="font-size: 0.7rem;">C5 - Proposta</div></div>
            </div>
        `;
    } else if (Object.keys(notasGen).length > 0 && notasGen.nota_total !== undefined) {
        const total = notasGen.nota_total || 0;
        const cor = total >= 320 ? 'verde' : (total >= 240 ? 'laranja' : 'vermelho');
        const corClass = cor === 'verde' ? '#6a9e78' : (cor === 'laranja' ? '#e09060' : '#e07090');
        let nomeGen = {carta_aberta:'Carta Aberta',artigo_opiniao:'Artigo de Opinião',narrativa:'Narrativa',descricao:'Descrição',conto:'Conto',cronica:'Crônica'}[genero] || 'Texto';
        notasHtml = `
            <div class="nota-total" style="text-align: center; margin-bottom: 2rem; padding: 1.5rem; background: linear-gradient(135deg, #f8f4f0, #f0ece6); border-radius: 20px;">
                <span class="valor" style="font-family: 'Fraunces', serif; font-size: 4rem; font-weight: 500; color: ${corClass};">${total}</span>
                <span class="max" style="font-size: 1.5rem; color: #9e8e84;">/400</span>
                <p style="margin-top: 0.5rem; color: #6b5d54;">Nota - ${nomeGen}</p>
            </div>
            <div class="notas-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #fff0f4; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasGen.estrutura || 0}</div><div class="nota-label" style="font-size: 0.7rem;">Estrutura</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f0f6ff; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasGen.adequacao_genero || 0}</div><div class="nota-label" style="font-size: 0.7rem;">Adequação</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f0fff4; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasGen.clareza_coerencia || 0}</div><div class="nota-label" style="font-size: 0.7rem;">Clareza</div></div>
                <div class="nota-card" style="text-align: center; padding: 1rem; background: #f8f0ff; border-radius: 16px;"><div class="nota-valor" style="font-size: 1.8rem; font-weight: 600;">${notasGen.gramatica || 0}</div><div class="nota-label" style="font-size: 0.7rem;">Gramática</div></div>
            </div>
        `;
    }
    
    return `
        <div class="animate-fade-in">
            ${notasHtml}
            
            ${resposta.erros_encontrados && resposta.erros_encontrados.length > 0 ? `
            <div class="result-section">
                <h3><i class="fas fa-exclamation-triangle" style="color: #e07090;"></i> Erros encontrados</h3>
                <ul class="erros" style="list-style: none; padding-left: 0;">${(resposta.erros_encontrados || []).map(e => `<li style="margin-bottom: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #ede8e2;"><i class="fas fa-times-circle" style="color: #e07090; margin-right: 0.5rem;"></i>${e}</li>`).join('')}</ul>
            </div>
            ` : ''}
            
            ${resposta.sugestoes_correcao && resposta.sugestoes_correcao.length > 0 ? `
            <div class="result-section">
                <h3><i class="fas fa-wrench" style="color: #6a9e78;"></i> Sugestões de correção</h3>
                <ul style="list-style: none; padding-left: 0;">${(resposta.sugestoes_correcao || []).map(s => `<li style="margin-bottom: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #ede8e2;"><i class="fas fa-arrow-right" style="color: #6a9e78; margin-right: 0.5rem;"></i>${s}</li>`).join('')}</ul>
            </div>
            ` : ''}
            
            ${resposta.exemplo_reescrita ? `
            <div class="exemplo-reescrita" style="background: linear-gradient(135deg, #f0fff4, #e8f5e8); border-radius: 16px; padding: 1.5rem; margin: 1.5rem 0;">
                <h3><i class="fas fa-pen-fancy" style="color: #6a9e78;"></i> Exemplo de reescrita</h3>
                <p class="label" style="font-weight: 600; margin-top: 1rem;">🔴 Trecho original:</p>
                <p class="original" style="background: #fff0f0; padding: 0.75rem; border-radius: 12px; margin: 0.5rem 0;">"${resposta.exemplo_reescrita.trecho_original}"</p>
                <p class="label" style="font-weight: 600;">🟢 Versão melhorada:</p>
                <p class="melhorado" style="background: #e8f5e8; padding: 0.75rem; border-radius: 12px; margin: 0.5rem 0;">"${resposta.exemplo_reescrita.trecho_reescrito}"</p>
                <p class="explicacao" style="margin-top: 0.75rem; color: #6b5d54; font-size: 0.85rem;"><i class="fas fa-info-circle"></i> ${resposta.exemplo_reescrita.explicacao}</p>
            </div>
            ` : ''}
            
            ${resposta.feedback_final ? `
            <div class="feedback" style="background: linear-gradient(135deg, #f8f4f0, #f0ece6); border-radius: 16px; padding: 1.5rem; margin-top: 1.5rem;">
                <h3><i class="fas fa-heart" style="color: #e07090;"></i> Feedback final</h3>
                <p style="margin-top: 0.75rem; line-height: 1.6;">${resposta.feedback_final}</p>
            </div>
            ` : ''}
        </div>
    `;
}

function gerarHtmlAmbos(resposta, genero) {
    // Separa ajuda e correção
    const ajudaHtml = gerarHtmlAjuda(resposta);
    const correcaoHtml = gerarHtmlCorrecao(resposta, genero);
    
    return `
        <div class="animate-fade-in">
            <div class="ambos-ajuda" style="margin-bottom: 2.5rem; border-bottom: 2px solid #f0ece6; padding-bottom: 1rem;">
                <h2 style="font-family: 'Fraunces', serif; font-size: 1.5rem; font-style: italic;"><i class="fas fa-lightbulb" style="color: #e09060;"></i> Ajuda - Estrutura e Dicas</h2>
                ${ajudaHtml}
            </div>
            <div class="ambos-correcao">
                <h2 style="font-family: 'Fraunces', serif; font-size: 1.5rem; font-style: italic;"><i class="fas fa-check-double" style="color: #6a9e78;"></i> Correção e Avaliação</h2>
                ${correcaoHtml}
            </div>
        </div>
    `;
}

function mostrarErro(mensagem) {
    errorContainer.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${mensagem}`;
    errorContainer.classList.remove('hidden');
    resultadoContainer.classList.add('hidden');
    
    // Auto-esconde após 5 segundos
    setTimeout(() => {
        errorContainer.classList.add('hidden');
    }, 5000);
}