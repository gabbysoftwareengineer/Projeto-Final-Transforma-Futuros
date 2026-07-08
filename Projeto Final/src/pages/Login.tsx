import React, { useState } from 'react';
import {
  GraduationCap,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const validateEmail = (emailStr: string) => {
    return /\S+@\S+\.\S+/.test(emailStr);
  };

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email) {
      setError('Por favor, informe seu e-mail.');
      return;
    }
    if (!validateEmail(email)) {
      setError('Por favor, insira um e-mail válido.');
      return;
    }

    if (isForgotMode) {
      setLoading(true);
      try {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Erro ao processar requisição');

        setSuccessMsg('E-mail de recuperação enviado com sucesso! Verifique sua caixa de entrada.');
        setIsForgotMode(false);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Ocorreu um erro ao enviar e-mail de recuperação. Tente novamente.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) {
      setError('Por favor, insira sua senha.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (isSignUp) {
      if (password !== confirmPassword) {
        setError('As senhas digitadas não coincidem.');
        return;
      }
      setLoading(true);
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Erro ao registrar usuário');

        localStorage.setItem('user_email', data.email);
        setSuccessMsg('Conta criada com sucesso! Carregando painel...');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Erro ao criar conta. Verifique os dados e tente novamente.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Credenciais inválidas');

        localStorage.setItem('user_email', data.email);
        setTimeout(() => {
          window.location.reload();
        }, 300);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'Ocorreu um erro ao realizar o login. Tente novamente.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans transition-all duration-300">
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <div className="bg-[#3B82F6] text-white p-1.5 rounded flex items-center justify-center font-bold text-base shadow-sm">
          A+
        </div>
        <div>
          <h1 className="font-display font-bold text-lg text-slate-800 tracking-tight">
            Aprova<span className="text-[#3B82F6]">+</span>
          </h1>
        </div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-[#3B82F6]">
          <GraduationCap className="h-12 w-12 stroke-[1.5]" />
        </div>
        <h2 className="mt-4 text-center text-3xl font-display font-extrabold text-slate-900 tracking-tight">
          {isForgotMode
            ? 'Recuperar Senha'
            : isSignUp
              ? 'Criar Nova Conta'
              : 'Entre na sua Conta'}
        </h2>
        <p className="mt-1.5 text-center text-xs text-slate-500 max-w">
          {isForgotMode
            ? 'Enviaremos um link de redefinição para o seu e-mail'
            : isSignUp
              ? 'Seja bem-vindo! Tenha seu painel individual de estudos'
              : 'Seu ecossistema inteligente de alta performance para concursos'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-205/80 rounded-xl space-y-5">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2 text-xs"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-start gap-2 text-xs"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </motion.div>
          )}

          <form onSubmit={handleAuthAction} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                E-mail de Acesso
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="exemplo@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] text-sm text-slate-800 transition duration-150 font-sans"
                />
              </div>
            </div>

            {!isForgotMode && (
              <>
                <div>
                  <div className="flex justify-between items-center">
                    <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                      Senha
                    </label>
                    {!isSignUp && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotMode(true);
                          setError(null);
                          setSuccessMsg(null);
                        }}
                        className="text-[11px] font-semibold text-[#3B82F6] hover:underline cursor-pointer"
                      >
                        Esqueceu a senha?
                      </button>
                    )}
                  </div>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="No mínimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-9 pr-10 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] text-sm text-slate-800 transition duration-150 font-sans"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isSignUp && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-1"
                  >
                    <label htmlFor="confirmPassword" className="block text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                      Confirmar sua Senha
                    </label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Repita a mesma senha"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="block w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] text-sm text-slate-800 transition duration-150 font-sans"
                      />
                    </div>
                  </motion.div>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#3B82F6] hover:bg-[#2563EB] disabled:bg-slate-350 text-white font-bold text-xs py-2.5 px-4 rounded-lg shadow-sm flex items-center justify-center space-x-1.5 transition duration-150 cursor-pointer uppercase tracking-wider font-sans mt-2"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>
                    {isForgotMode
                      ? 'Enviar Link'
                      : isSignUp
                        ? 'Registrar e Entrar'
                        : 'Entrar na Plataforma'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4 text-center text-xs">
            {isForgotMode ? (
              <button
                type="button"
                onClick={() => {
                  setIsForgotMode(false);
                  setError(null);
                  setSuccessMsg(null);
                }}
                className="font-bold text-[#3B82F6] hover:underline cursor-pointer"
              >
                Voltar para o Login
              </button>
            ) : isSignUp ? (
              <p className="text-slate-500">
                Já possui uma conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="font-bold text-[#3B82F6] hover:underline cursor-pointer"
                >
                  Entrar aqui
                </button>
              </p>
            ) : (
              <p className="text-slate-500">
                Novo por aqui?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError(null);
                    setSuccessMsg(null);
                  }}
                  className="font-bold text-emerald-600 hover:underline cursor-pointer"
                >
                  Crie sua conta gratuitamente
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

