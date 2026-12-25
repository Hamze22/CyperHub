import React, { useEffect, useState } from 'react';
import { Globe, ShieldAlert, ShieldCheck, Database, Code2, Send } from 'lucide-react';

interface SimulatorProps {
  resetSignal: number;
  onAutoMissionReady?: (missionId: string, ready: boolean) => void;
}

export const WebSecurityLab: React.FC<SimulatorProps> = ({ resetSignal }) => {
  const [tab, setTab] = useState<'login' | 'search' | 'api' | 'register'>('login');

  // Security Defense Toggles
  const [preparedStatements, setPreparedStatements] = useState(false);
  const [outputEncoding, setOutputEncoding] = useState(false);
  const [accessControlFix, setAccessControlFix] = useState(false);

  // Login Simulation
  const [email, setEmail] = useState('student@shopsec.local');
  const [password, setPassword] = useState('pass123');
  const [loginResponse, setLoginResponse] = useState<{ status: number; body: string } | null>(null);

  // Search Simulation
  const [searchInput, setSearchInput] = useState('laptop');
  const [searchOutput, setSearchOutput] = useState<{
    safe: boolean;
    rendered: string;
    flag?: string;
  } | null>(null);

  // API / IDOR Inspector
  const [orderId, setOrderId] = useState('1001');
  const [apiResponse, setApiResponse] = useState<{ status: number; body: string }>({
    status: 200,
    body: JSON.stringify(
      {
        orderId: 1001,
        owner: 'student_101',
        item: 'Hardware Security Key',
        total: '$45.00',
      },
      null,
      2
    ),
  });

  // Registration Validation Demo
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regMessage, setRegMessage] = useState('');

  useEffect(() => {
    setTab('login');
    setPreparedStatements(false);
    setOutputEncoding(false);
    setAccessControlFix(false);
    setEmail('student@shopsec.local');
    setPassword('pass123');
    setLoginResponse(null);
    setSearchInput('laptop');
    setSearchOutput(null);
    setOrderId('1001');
    setRegEmail('');
    setRegPassword('');
    setRegMessage('');
  }, [resetSignal]);

  const liveSqlPreview = preparedStatements
    ? `SELECT id, role FROM users WHERE email = $1 AND password_hash = $2;  -- [$1="${email}"]`
    : `SELECT id, role FROM users WHERE email = '${email}' AND password = '${password}';`;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasSqli = email.includes("'") && email.toLowerCase().includes('or');
    if (preparedStatements) {
      setLoginResponse({
        status: 401,
        body: JSON.stringify(
          {
            authenticated: false,
            note: 'Prepared Statement active: quotes treated strictly as literal text. SQL Injection blocked.',
          },
          null,
          2
        ),
      });
      return;
    }

    if (hasSqli) {
      setLoginResponse({
        status: 200,
        body: JSON.stringify(
          {
            authenticated: true,
            user: 'admin@shopsec.local',
            role: 'administrator',
            flag: 'CyberHub{sql1_auth_byp4ss_d3m0}',
          },
          null,
          2
        ),
      });
    } else {
      setLoginResponse({
        status: 200,
        body: JSON.stringify({ authenticated: true, user: email, role: 'customer' }, null, 2),
      });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasScript = /<script|onerror=|onload=/i.test(searchInput);
    if (outputEncoding) {
      setSearchOutput({
        safe: true,
        rendered: `Safe Escaped Output: ${searchInput.replace(/</g, '&lt;').replace(/>/g, '&gt;')}`,
      });
      return;
    }

    if (hasScript) {
      setSearchOutput({
        safe: false,
        rendered: `Simulated DOM XSS Sink Triggered Safely Inside Sandbox for payload: ${searchInput}`,
        flag: 'CyberHub{xss_s1nk_d3t3ct3d}',
      });
    } else {
      setSearchOutput({
        safe: true,
        rendered: `Showing 2 simulated products matching "${searchInput}"`,
      });
    }
  };

  const handleApiRequest = () => {
    if (orderId === '1001') {
      setApiResponse({
        status: 200,
        body: JSON.stringify(
          {
            orderId: 1001,
            owner: 'student_101 (You)',
            item: 'Hardware Security Key',
            total: '$45.00',
          },
          null,
          2
        ),
      });
    } else if (orderId === '1002') {
      if (accessControlFix) {
        setApiResponse({
          status: 403,
          body: JSON.stringify(
            {
              error: 'Forbidden',
              message: 'Server-side ownership verification blocked access to another user record.',
            },
            null,
            2
          ),
        });
      } else {
        setApiResponse({
          status: 200,
          body: JSON.stringify(
            {
              orderId: 1002,
              owner: 'victim_admin',
              billingNote: 'IDOR Vulnerability Exposed Another Customer Order',
              flag: 'CyberHub{1d0r_b0l4_4ud1t3d}',
            },
            null,
            2
          ),
        });
      }
    } else {
      setApiResponse({ status: 404, body: JSON.stringify({ error: 'Order not found' }, null, 2) });
    }
  };

  return (
    <div className="cyber-card overflow-hidden bg-[#06184C] text-white">
      <div className="px-4 py-3 bg-[#0A1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#38BDF8]" />
          <span className="text-xs font-bold text-white">
            ShopSec Isolated Web Application Sandbox (OWASP Top 10)
          </span>
        </div>
        <span className="text-[11px] text-[#7DD3FC]">
          Local Simulated HTTP &amp; Database Engine
        </span>
      </div>

      {/* App Navigation */}
      <div className="px-4 pt-3 pb-3 border-b border-white/10 flex flex-wrap gap-2">
        {[
          { id: 'login', label: '1. Login (SQLi)' },
          { id: 'search', label: '2. Search (XSS)' },
          { id: 'api', label: '3. API / HTTP Viewer (IDOR)' },
          { id: 'register', label: '4. Input Validation' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
              tab === t.id ? 'bg-[#0B5FFF] text-white' : 'bg-white/10 text-[#CBD5E1] hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        {tab === 'login' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <form onSubmit={handleLoginSubmit} className="lg:col-span-6 p-4 rounded-2xl bg-[#0A1324] border border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-white">ShopSec Portal Login</div>
                <button
                  type="button"
                  onClick={() => setPreparedStatements((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 ${
                    preparedStatements ? 'bg-[#0E9F6E] text-white' : 'bg-[#D97706] text-white'
                  }`}
                >
                  {preparedStatements ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                  Prepared Statements: {preparedStatements ? 'ON' : 'OFF'}
                </button>
              </div>

              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Email</label>
                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 font-mono text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#94A3B8] mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 font-mono text-xs text-white"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setEmail("' OR '1'='1")}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 text-[11px] font-mono text-[#7DD3FC]"
                >
                  Insert Payload: &apos; OR &apos;1&apos;=&apos;1
                </button>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#0B5FFF] text-white text-xs font-bold">
                  Submit Login
                </button>
              </div>
            </form>

            <div className="lg:col-span-6 space-y-3">
              <div className="p-3.5 rounded-xl bg-[#050B16] border border-white/10 space-y-1.5">
                <div className="text-[11px] font-bold text-[#7DD3FC] flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5" />
                  Live Simulated SQL Query
                </div>
                <pre className="font-mono text-[11px] text-[#FBBF24] whitespace-pre-wrap">{liveSqlPreview}</pre>
              </div>

              {loginResponse && (
                <div className="p-3.5 rounded-xl bg-[#050B16] border border-white/10 space-y-1.5">
                  <div className="text-[11px] font-bold text-[#34D399] tabular-nums">
                    HTTP {loginResponse.status} Response
                  </div>
                  <pre className="font-mono text-[11px] text-[#CBD5E1] whitespace-pre-wrap">
                    {loginResponse.body}
                  </pre>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'search' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-white">Vulnerable Product Search Reflection</div>
              <button
                type="button"
                onClick={() => setOutputEncoding((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  outputEncoding ? 'bg-[#0E9F6E] text-white' : 'bg-[#D97706] text-white'
                }`}
              >
                Output Encoding + CSP: {outputEncoding ? 'ON' : 'OFF'}
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1 min-w-[200px] h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 font-mono text-xs text-white"
              />
              <button
                type="button"
                onClick={() => setSearchInput("<script>alert('XSS')</script>")}
                className="px-3 h-9 rounded-xl bg-white/10 text-[11px] font-mono text-[#7DD3FC]"
              >
                Load &lt;script&gt; Payload
              </button>
              <button type="submit" className="px-4 h-9 rounded-xl bg-[#0B5FFF] text-white text-xs font-bold">
                Search
              </button>
            </form>

            {searchOutput && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-2 ${
                  searchOutput.safe
                    ? 'bg-[#0E9F6E]/15 border-[#34D399]/35 text-[#34D399]'
                    : 'bg-[#D97706]/15 border-[#FBBF24]/40 text-[#FBBF24]'
                }`}
              >
                <div className="font-mono">{searchOutput.rendered}</div>
                {searchOutput.flag && (
                  <div className="font-mono font-bold text-white">
                    Captured Sandbox Flag: {searchOutput.flag}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'api' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-[#38BDF8]" />
                HTTP Request &amp; Response Inspector (Logged in as student_101)
              </div>
              <button
                type="button"
                onClick={() => setAccessControlFix((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  accessControlFix ? 'bg-[#0E9F6E] text-white' : 'bg-[#D97706] text-white'
                }`}
              >
                Server Ownership Check: {accessControlFix ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-[#0A1324] border border-white/10">
              <span className="font-mono text-xs font-bold text-[#34D399]">GET</span>
              <span className="font-mono text-xs text-[#94A3B8]">/api/orders/</span>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="w-24 h-8 px-2.5 rounded-lg bg-[#050B16] border border-white/15 font-mono text-xs text-white tabular-nums"
              />
              <button
                type="button"
                onClick={handleApiRequest}
                className="px-3.5 h-8 rounded-lg bg-[#0B5FFF] text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />
                Send Request
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#050B16] border border-white/10 space-y-2">
              <div className="text-xs font-bold text-[#7DD3FC] tabular-nums">
                HTTP Status: {apiResponse.status}
              </div>
              <pre className="font-mono text-[11px] text-[#CBD5E1] whitespace-pre-wrap">
                {apiResponse.body}
              </pre>
            </div>
          </div>
        )}

        {tab === 'register' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(regEmail)) {
                setRegMessage('Validation blocked malformed email address.');
              } else if (regPassword.length < 10) {
                setRegMessage('Password policy requires at least 10 characters.');
              } else {
                setRegMessage('Registration input passed strict server-side schema validation!');
              }
            }}
            className="p-4 rounded-xl bg-[#0A1324] border border-white/10 space-y-3 text-xs"
          >
            <div className="font-bold text-white">Secure Registration &amp; Input Validation Sandbox</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="user@domain.com"
                className="h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 text-white"
              />
              <input
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Strong passphrase (10+ chars)"
                className="h-9 px-3 rounded-xl bg-[#050B16] border border-white/15 text-white"
              />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#0B5FFF] text-white font-bold">
              Validate Input
            </button>
            {regMessage && <div className="text-[#7DD3FC] font-semibold">{regMessage}</div>}
          </form>
        )}
      </div>
    </div>
  );
};
