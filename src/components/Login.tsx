/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStore } from '../store';
import { Mail, Lock, Loader2, AlertCircle, Shield } from 'lucide-react';

export default function Login() {
  const { login } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsLoading(true);

    // Simulate Electron loading connection time
    setTimeout(() => {
      const success = login(email, password, rememberMe);
      setIsLoading(false);
      if (!success) {
        setErrorMsg('账号或密码验证失败，请核对后重试');
      }
    }, 1000);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F5F7FA] font-sans antialiased text-[#111827]">
      {/* Centered Login Card */}
      <div className="w-96 bg-white rounded-2xl shadow-xl p-8 border border-[#E5E7EB] transition-all duration-300">
        
        {/* Brand Logo & Header */}
        <div className="flex flex-col items-center text-center mb-8">
          {/* Custom L Gradient Logo */}
          <div className="w-14 h-14 bg-gradient-to-tr from-[#2563EB] to-[#8B5CF6] rounded-2xl flex items-center justify-center shadow-md shadow-blue-500/20 mb-4 transition-transform hover:scale-105 duration-300">
            <span className="text-white text-3xl font-black font-mono tracking-tighter">L</span>
          </div>
          
          <h1 className="text-2xl font-black tracking-tight text-[#111827] mb-1">
            欢迎回到 LumByte
          </h1>
          <p className="text-xs text-[#4B5563] font-medium tracking-wide">
            请输入您的账号信息，开始拓客之旅
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Email input field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#4B5563] tracking-wide block">
              企业邮箱
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#9CA3AF]">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="name@company.com"
                className="w-full bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:text-[#111827] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-[#9CA3AF] text-[#111827]"
              />
            </div>
          </div>

          {/* Password input field */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#4B5563] tracking-wide block">
              登录密码
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-[#9CA3AF]">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="请输入您的密码"
                className="w-full bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium focus:text-[#111827] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-[#9CA3AF] text-[#111827]"
              />
            </div>
          </div>

          {/* Remember me & Forget password placeholder */}
          <div className="flex items-center justify-between text-xs text-[#4B5563] pt-1">
            <label className="flex items-center gap-2 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-[#2563EB] border-[#E5E7EB] rounded focus:ring-blue-500/10 cursor-pointer accent-[#2563EB]"
              />
              <span>保持登录状态</span>
            </label>
            <button
              type="button"
              onClick={() => setErrorMsg('重置密匙提示：请联系系统管理员（admin@lumbyte.com）获取重置链接。')}
              className="font-bold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
            >
              重置密码？
            </button>
          </div>

          {/* Error Feed */}
          {errorMsg && (
            <div className="flex items-center gap-2 bg-[#FEE2E2] border border-[#FCA5A5] text-[#EF4444] rounded-xl p-3 text-xs font-semibold animate-shake">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Button Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2.5 px-4 font-bold rounded-full transition-all duration-300 transform active:scale-[0.98] disabled:opacity-80 flex items-center justify-center gap-2 mt-4 cursor-pointer shadow-md shadow-blue-500/10"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>正在验证账号信息...</span>
              </>
            ) : (
              <span>立即登录</span>
            )}
          </button>

        </form>

        {/* Demo credentials tip */}
        <div className="mt-6 text-center text-xs text-slate-500 bg-slate-50 p-2.5 border border-slate-100 rounded-xl leading-relaxed">
          体验账号：<span className="font-mono font-bold select-all text-blue-600">admin@lumbyte.com</span>
          <br />
          使用密码：<span className="font-mono font-bold select-all text-blue-600">admin123</span>
        </div>

        {/* Footer info lock */}
        <div className="mt-6 pt-4 border-t border-[#E5E7EB] text-center text-[10px] text-[#9CA3AF] font-mono flex items-center justify-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>LumByte Client-Side Core v1.0.0</span>
        </div>

      </div>
    </div>
  );
}
