import React, { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusCircle, CheckCircle2, AlertCircle, Loader2, UploadCloud, FileText, ChevronRight, XCircle, Hash, ExternalLink, Copy, Shield, Download, Share2, Link2, Eye, Layout } from 'lucide-react'
import axios from 'axios'
import confetti from 'canvas-confetti'
import { QRCodeSVG } from 'qrcode.react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function calculateLocalHash(file) {
  const buffer = await file.arrayBuffer()
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

const CopyButton = ({ text, label }) => {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button onClick={handleCopy} className="p-1 rounded hover:bg-white/10 transition-colors text-white/30 hover:text-white/60" title={label || 'Copy'}>
      {copied ? <CheckCircle2 size={12} className="text-emerald-400" /> : <Copy size={12} />}
    </button>
  )
}

/* ═══════════════════════════════════════════════════════════════
   3 Certificate Templates — Canvas Rendering Functions
   ═══════════════════════════════════════════════════════════════ */

const TEMPLATES = {
  modern: {
    id: 'modern',
    name: 'Modern',
    desc: 'Dark theme with indigo accents',
    accent: '#6366f1',
    preview: '#0a0a14',
  },
  classic: {
    id: 'classic',
    name: 'Classic',
    desc: 'Warm parchment with gold details',
    accent: '#d4a853',
    preview: '#1a170f',
  },
  executive: {
    id: 'executive',
    name: 'Executive',
    desc: 'Platinum finish with geometric lines',
    accent: '#94a3b8',
    preview: '#0c0c12',
  },
}

/* ── Helper: draw common footer details ─────────────────────── */
function drawFooterDetails(ctx, W, H, certData, colors) {
  const detailY = H - 230
  ctx.textAlign = 'left'

  // Left column
  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('TOKEN ID', 80, detailY)
  ctx.fillStyle = colors.dimValue
  ctx.font = '500 13px monospace'
  ctx.fillText(certData.tokenId != null ? `#${certData.tokenId}` : '#—', 80, detailY + 18)

  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('CREDENTIAL TYPE', 80, detailY + 50)
  ctx.fillStyle = colors.dimValue
  ctx.font = '500 13px Arial, sans-serif'
  ctx.fillText(certData.credentialType || 'Certification', 80, detailY + 68)

  // Center column
  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('ISSUED ON', 420, detailY)
  ctx.fillStyle = colors.dimValue
  ctx.font = '500 13px Arial, sans-serif'
  ctx.fillText(certData.date || new Date().toLocaleDateString(), 420, detailY + 18)

  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('NETWORK', 420, detailY + 50)
  ctx.fillStyle = colors.dimValue
  ctx.font = '500 13px Arial, sans-serif'
  ctx.fillText('Polygon Amoy', 420, detailY + 68)

  // Right column
  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('WALLET', 740, detailY)
  ctx.fillStyle = colors.accent
  ctx.font = '500 11px monospace'
  const walletDisplay = certData.wallet
    ? `${certData.wallet.substring(0, 12)}...${certData.wallet.substring(certData.wallet.length - 8)}`
    : '0x...'
  ctx.fillText(walletDisplay, 740, detailY + 18)

  ctx.fillStyle = colors.dimLabel
  ctx.font = '600 9px Arial, sans-serif'
  ctx.fillText('DOCUMENT HASH', 740, detailY + 50)
  ctx.fillStyle = colors.accentDim
  ctx.font = '500 9px monospace'
  const hashDisplay = certData.documentHash ? `${certData.documentHash.substring(0, 24)}...` : '—'
  ctx.fillText(hashDisplay, 740, detailY + 68)

  // Bottom divider
  ctx.fillStyle = colors.line
  ctx.fillRect(80, H - 130, W - 160, 1)

  // Footer text
  ctx.textAlign = 'center'
  ctx.fillStyle = colors.footer
  ctx.font = '500 10px Arial, sans-serif'
  ctx.fillText('Verified on the blockchain via CredX Protocol  •  Soulbound Token (ERC-721)  •  Immutable & Non-Transferable', W / 2, H - 100)

  if (certData.ipfsCID) {
    ctx.fillStyle = colors.accentDim
    ctx.font = '400 9px monospace'
    ctx.fillText(`IPFS: ${certData.ipfsCID}`, W / 2, H - 75)
  }

  if (certData.txHash) {
    ctx.fillStyle = colors.footer
    ctx.font = '400 8px monospace'
    ctx.fillText(`TX: ${certData.txHash}`, W / 2, H - 55)
  }
}

/* ── Template 1: MODERN (dark indigo) ───────────────────────── */
function drawModernTemplate(ctx, W, H, certData) {
  const bgGrad = ctx.createLinearGradient(0, 0, W, H)
  bgGrad.addColorStop(0, '#0a0a14')
  bgGrad.addColorStop(1, '#0f0f1e')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, W, H)

  // Border
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.25)'
  ctx.lineWidth = 2
  ctx.strokeRect(30, 30, W - 60, H - 60)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'
  ctx.lineWidth = 1
  ctx.strokeRect(40, 40, W - 80, H - 80)

  // Corner accents
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.6)'
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(30, 70); ctx.lineTo(30, 30); ctx.lineTo(70, 30); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(W-70, 30); ctx.lineTo(W-30, 30); ctx.lineTo(W-30, 70); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(30, H-70); ctx.lineTo(30, H-30); ctx.lineTo(70, H-30); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(W-70, H-30); ctx.lineTo(W-30, H-30); ctx.lineTo(W-30, H-70); ctx.stroke()

  // Logo circle
  ctx.fillStyle = 'rgba(99, 102, 241, 0.12)'
  ctx.beginPath(); ctx.arc(W/2, 115, 28, 0, Math.PI*2); ctx.fill()
  ctx.fillStyle = '#6366f1'
  ctx.font = 'bold 18px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('✦', W/2, 122)

  // Protocol label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.font = '600 10px Arial, sans-serif'
  ctx.fillText('C R E D X   P R O T O C O L', W/2, 168)

  // Title
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 34px Arial, sans-serif'
  ctx.fillText('CERTIFICATE OF VERIFICATION', W/2, 218)

  // Divider
  const divGrad = ctx.createLinearGradient(W/2-150, 0, W/2+150, 0)
  divGrad.addColorStop(0, 'rgba(99,102,241,0)')
  divGrad.addColorStop(0.5, 'rgba(99,102,241,0.6)')
  divGrad.addColorStop(1, 'rgba(99,102,241,0)')
  ctx.fillStyle = divGrad
  ctx.fillRect(W/2-150, 238, 300, 2)

  // Body
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = '400 14px Arial, sans-serif'
  ctx.fillText('This is to certify that', W/2, 280)

  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 40px Arial, sans-serif'
  ctx.fillText(certData.name || 'Recipient Name', W/2, 328)

  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = '400 14px Arial, sans-serif'
  ctx.fillText('has been awarded an on-chain credential for', W/2, 370)

  ctx.fillStyle = '#818cf8'
  ctx.font = 'bold 26px Arial, sans-serif'
  ctx.fillText(certData.course || 'Course Name', W/2, 415)

  if (certData.grade && certData.grade !== 'N/A') {
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = '500 15px Arial, sans-serif'
    ctx.fillText(`Grade: ${certData.grade}`, W/2, 450)
  }

  drawFooterDetails(ctx, W, H, certData, {
    dimLabel: 'rgba(255,255,255,0.35)',
    dimValue: 'rgba(255,255,255,0.75)',
    accent: 'rgba(99,102,241,0.8)',
    accentDim: 'rgba(99,102,241,0.55)',
    line: 'rgba(255,255,255,0.06)',
    footer: 'rgba(255,255,255,0.25)',
  })
}

/* ── Template 2: CLASSIC (warm gold) ────────────────────────── */
function drawClassicTemplate(ctx, W, H, certData) {
  // Warm dark parchment background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H)
  bgGrad.addColorStop(0, '#141210')
  bgGrad.addColorStop(0.5, '#1a170f')
  bgGrad.addColorStop(1, '#12100c')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, W, H)

  // Double border — gold
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.35)'
  ctx.lineWidth = 2
  ctx.strokeRect(28, 28, W-56, H-56)
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.15)'
  ctx.lineWidth = 1
  ctx.strokeRect(38, 38, W-76, H-76)
  // Inner ornamental line
  ctx.strokeStyle = 'rgba(212, 168, 83, 0.08)'
  ctx.lineWidth = 1
  ctx.strokeRect(50, 50, W-100, H-100)

  // Top ornament — horizontal gold line with diamond
  const ornY = 80
  const ornLineGrad = ctx.createLinearGradient(100, 0, W-100, 0)
  ornLineGrad.addColorStop(0, 'rgba(212, 168, 83, 0)')
  ornLineGrad.addColorStop(0.3, 'rgba(212, 168, 83, 0.3)')
  ornLineGrad.addColorStop(0.5, 'rgba(212, 168, 83, 0.5)')
  ornLineGrad.addColorStop(0.7, 'rgba(212, 168, 83, 0.3)')
  ornLineGrad.addColorStop(1, 'rgba(212, 168, 83, 0)')
  ctx.fillStyle = ornLineGrad
  ctx.fillRect(100, ornY, W-200, 1)

  // Diamond at center of ornament
  ctx.fillStyle = 'rgba(212, 168, 83, 0.6)'
  ctx.save()
  ctx.translate(W/2, ornY)
  ctx.rotate(Math.PI / 4)
  ctx.fillRect(-5, -5, 10, 10)
  ctx.restore()

  // Protocol label
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(212, 168, 83, 0.5)'
  ctx.font = '600 10px Arial, sans-serif'
  ctx.fillText('C R E D X   P R O T O C O L', W/2, 115)

  // Title
  ctx.fillStyle = 'rgba(255, 248, 230, 0.95)'
  ctx.font = 'bold 36px Georgia, serif'
  ctx.fillText('Certificate of Achievement', W/2, 168)

  // Divider
  const divGrad = ctx.createLinearGradient(W/2-180, 0, W/2+180, 0)
  divGrad.addColorStop(0, 'rgba(212, 168, 83, 0)')
  divGrad.addColorStop(0.5, 'rgba(212, 168, 83, 0.4)')
  divGrad.addColorStop(1, 'rgba(212, 168, 83, 0)')
  ctx.fillStyle = divGrad
  ctx.fillRect(W/2-180, 190, 360, 1)

  // Body
  ctx.fillStyle = 'rgba(255, 248, 230, 0.55)'
  ctx.font = 'italic 14px Georgia, serif'
  ctx.fillText('This certificate is proudly presented to', W/2, 235)

  ctx.fillStyle = 'rgba(255, 248, 230, 0.95)'
  ctx.font = 'bold 42px Georgia, serif'
  ctx.fillText(certData.name || 'Recipient Name', W/2, 290)

  // Underline beneath name
  const nameWidth = ctx.measureText(certData.name || 'Recipient Name').width
  ctx.fillStyle = 'rgba(212, 168, 83, 0.2)'
  ctx.fillRect(W/2 - nameWidth/2 - 20, 300, nameWidth + 40, 1)

  ctx.fillStyle = 'rgba(255, 248, 230, 0.55)'
  ctx.font = 'italic 14px Georgia, serif'
  ctx.fillText('for successfully completing the program of study in', W/2, 340)

  ctx.fillStyle = '#d4a853'
  ctx.font = 'bold 28px Georgia, serif'
  ctx.fillText(certData.course || 'Course Name', W/2, 390)

  if (certData.grade && certData.grade !== 'N/A') {
    ctx.fillStyle = 'rgba(255, 248, 230, 0.55)'
    ctx.font = '500 15px Georgia, serif'
    ctx.fillText(`with the grade of ${certData.grade}`, W/2, 425)
  }

  // Bottom ornament
  ctx.fillStyle = ornLineGrad
  ctx.fillRect(100, H - 245, W-200, 1)

  drawFooterDetails(ctx, W, H, certData, {
    dimLabel: 'rgba(255,248,230,0.3)',
    dimValue: 'rgba(255,248,230,0.65)',
    accent: 'rgba(212,168,83,0.75)',
    accentDim: 'rgba(212,168,83,0.5)',
    line: 'rgba(212,168,83,0.08)',
    footer: 'rgba(255,248,230,0.2)',
  })
}

/* ── Template 3: EXECUTIVE (platinum/silver) ────────────────── */
function drawExecutiveTemplate(ctx, W, H, certData) {
  // Deep charcoal
  const bgGrad = ctx.createLinearGradient(0, 0, W, H)
  bgGrad.addColorStop(0, '#0c0c12')
  bgGrad.addColorStop(1, '#101018')
  ctx.fillStyle = bgGrad
  ctx.fillRect(0, 0, W, H)

  // Geometric corner brackets (L-shapes)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
  ctx.lineWidth = 1.5
  const brk = 60
  // TL
  ctx.beginPath(); ctx.moveTo(30, 30+brk); ctx.lineTo(30, 30); ctx.lineTo(30+brk, 30); ctx.stroke()
  // TR
  ctx.beginPath(); ctx.moveTo(W-30-brk, 30); ctx.lineTo(W-30, 30); ctx.lineTo(W-30, 30+brk); ctx.stroke()
  // BL
  ctx.beginPath(); ctx.moveTo(30, H-30-brk); ctx.lineTo(30, H-30); ctx.lineTo(30+brk, H-30); ctx.stroke()
  // BR
  ctx.beginPath(); ctx.moveTo(W-30-brk, H-30); ctx.lineTo(W-30, H-30); ctx.lineTo(W-30, H-30-brk); ctx.stroke()

  // Top horizontal line
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'
  ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(100, 70); ctx.lineTo(W-100, 70); ctx.stroke()

  // Vertical line accents left and right
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.04)'
  ctx.beginPath(); ctx.moveTo(60, 90); ctx.lineTo(60, H-90); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(W-60, 90); ctx.lineTo(W-60, H-90); ctx.stroke()

  // Protocol label
  ctx.textAlign = 'center'
  ctx.fillStyle = 'rgba(148, 163, 184, 0.45)'
  ctx.font = '700 9px Arial, sans-serif'
  ctx.fillText('C R E D X   ·   E X E C U T I V E   C E R T I F I C A T E', W/2, 100)

  // Title
  ctx.fillStyle = 'rgba(226, 232, 240, 0.95)'
  ctx.font = 'bold 32px Arial, sans-serif'
  ctx.fillText('CREDENTIAL VERIFICATION', W/2, 155)

  // Subtle center line under title
  ctx.fillStyle = 'rgba(148, 163, 184, 0.15)'
  ctx.fillRect(W/2 - 60, 170, 120, 1)

  // Body
  ctx.fillStyle = 'rgba(226, 232, 240, 0.5)'
  ctx.font = '400 13px Arial, sans-serif'
  ctx.fillText('Awarded to', W/2, 220)

  ctx.fillStyle = 'rgba(226, 232, 240, 0.95)'
  ctx.font = 'bold 44px Arial, sans-serif'
  ctx.fillText(certData.name || 'Recipient Name', W/2, 275)

  // Thin line under name
  ctx.fillStyle = 'rgba(148, 163, 184, 0.1)'
  ctx.fillRect(W/2 - 100, 290, 200, 1)

  ctx.fillStyle = 'rgba(226, 232, 240, 0.5)'
  ctx.font = '400 13px Arial, sans-serif'
  ctx.fillText('for demonstrated excellence in', W/2, 330)

  ctx.fillStyle = '#94a3b8'
  ctx.font = 'bold 28px Arial, sans-serif'
  ctx.fillText(certData.course || 'Course Name', W/2, 378)

  if (certData.grade && certData.grade !== 'N/A') {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)'
    ctx.font = '500 15px Arial, sans-serif'
    ctx.fillText(`Classification: ${certData.grade}`, W/2, 415)
  }

  // Horizontal line before footer
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)'
  ctx.beginPath(); ctx.moveTo(100, H-250); ctx.lineTo(W-100, H-250); ctx.stroke()

  drawFooterDetails(ctx, W, H, certData, {
    dimLabel: 'rgba(148,163,184,0.35)',
    dimValue: 'rgba(226,232,240,0.7)',
    accent: 'rgba(148,163,184,0.75)',
    accentDim: 'rgba(148,163,184,0.5)',
    line: 'rgba(148,163,184,0.07)',
    footer: 'rgba(148,163,184,0.2)',
  })
}

/* ── Main draw dispatcher ───────────────────────────────────── */
function drawCertificateToCanvas(certData, templateId = 'modern') {
  const W = 1200, H = 800
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  if (templateId === 'classic') drawClassicTemplate(ctx, W, H, certData)
  else if (templateId === 'executive') drawExecutiveTemplate(ctx, W, H, certData)
  else drawModernTemplate(ctx, W, H, certData)

  return canvas
}


/* ═══════════════════════════════════════════════════════════════
   Live Preview Component
   ═══════════════════════════════════════════════════════════════ */
const LivePreview = ({ formData, templateId }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const certData = {
      name: formData.name || '',
      course: formData.course || '',
      grade: formData.grade || '',
      wallet: formData.wallet || '',
      credentialType: formData.credentialType || 'Certification',
      date: new Date().toLocaleDateString(),
      tokenId: null,
      txHash: null,
      ipfsCID: null,
      documentHash: null,
    }

    const W = 1200, H = 800
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    if (templateId === 'classic') drawClassicTemplate(ctx, W, H, certData)
    else if (templateId === 'executive') drawExecutiveTemplate(ctx, W, H, certData)
    else drawModernTemplate(ctx, W, H, certData)
  }, [formData.name, formData.course, formData.grade, formData.wallet, formData.credentialType, templateId])

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-xl border border-white/[0.06]"
      style={{ aspectRatio: '1200 / 800' }}
    />
  )
}

const TemplateThumbnail = ({ templateId }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const certData = {
      name: 'John Doe',
      course: 'Advanced Credential',
      grade: 'A+',
      wallet: '0x12...345',
      credentialType: 'Certification',
      date: new Date().toLocaleDateString(),
      tokenId: null,
      txHash: null,
      ipfsCID: null,
      documentHash: null,
    }

    const W = 1200, H = 800
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')

    if (templateId === 'classic') drawClassicTemplate(ctx, W, H, certData)
    else if (templateId === 'executive') drawExecutiveTemplate(ctx, W, H, certData)
    else drawModernTemplate(ctx, W, H, certData)
  }, [templateId])

  return (
    <div className="w-full aspect-[3/2] rounded overflow-hidden mb-3 border border-white/10 relative bg-[#0a0a0f] pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover"
      />
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════
   AdminPanel Component
   ═══════════════════════════════════════════════════════════════ */
const AdminPanel = () => {
  const [formData, setFormData] = useState({ name: '', wallet: '', course: '', grade: '', credentialType: 'Certification' })
  const [file, setFile] = useState(null)
  const [localHash, setLocalHash] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)
  const [result, setResult] = useState(null)
  const [issuedMeta, setIssuedMeta] = useState(null)
  const [linkCopied, setLinkCopied] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState('modern')
  const fileInputRef = useRef(null)

  const credentialTypes = ['Certification', 'Degree', 'Diploma', 'Achievement', 'License', 'Badge']

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)
      const hash = await calculateLocalHash(selectedFile)
      setLocalHash(hash)
    }
  }

  const handleMint = async (e) => {
    if (e) e.preventDefault()
    if (!formData.name || !formData.wallet || !formData.course) {
      setStatus({ type: 'error', message: 'Name, wallet address, and course are required fields.' })
      return
    }
    setLoading(true)
    setStatus(null)
    setResult(null)
    
    const savedMeta = { ...formData, date: new Date().toLocaleDateString() }

    try {
      const data = new FormData()
      data.append('name', formData.name)
      data.append('wallet', formData.wallet)
      data.append('course', formData.course)
      data.append('grade', formData.grade || 'N/A')
      data.append('credentialType', formData.credentialType)
      data.append('date', new Date().toISOString())
      if (file) data.append('certificateFile', file)

      const res = await axios.post(`${API_URL}/api/issue-certificate`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      if (res.data.success) {
        setResult(res.data)
        setIssuedMeta(savedMeta)
        setStatus({ type: 'success', message: 'Credential successfully anchored on-chain.' })
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 }, colors: ['#6366f1', '#10b981'] })
      }
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.error || 'Failed to connect to issuance node. Is the backend running?' })
    }
    setLoading(false)
  }

  const handleReset = () => {
    setFormData({ name: '', wallet: '', course: '', grade: '', credentialType: 'Certification' })
    setFile(null)
    setLocalHash('')
    setResult(null)
    setIssuedMeta(null)
    setStatus(null)
    setLinkCopied(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const getShareableLink = useCallback(() => {
    if (!result) return ''
    if (result.ipfsGatewayURL) return result.ipfsGatewayURL
    if (result.ipfsCID) return `https://gateway.pinata.cloud/ipfs/${result.ipfsCID}`
    return ''
  }, [result])

  const getQRPayload = useCallback(() => {
    if (!result || !issuedMeta) return ''
    const payload = {
      protocol: 'CredX',
      version: '1.0',
      certificate: {
        recipientName: issuedMeta.name,
        course: issuedMeta.course,
        grade: issuedMeta.grade || 'N/A',
        credentialType: issuedMeta.credentialType,
        issuedOn: issuedMeta.date,
      },
      blockchain: {
        tokenId: result.tokenId,
        txHash: result.txHash,
        network: 'Polygon Amoy',
        standard: 'ERC-721 Soulbound',
      },
      cryptography: {
        documentHash: result.documentHash,
        ipfsCID: result.ipfsCID,
        fileCID: result.fileCID || null,
      },
      wallet: issuedMeta.wallet,
      verify: getShareableLink() || `https://gateway.pinata.cloud/ipfs/${result.ipfsCID}`,
    }
    return JSON.stringify(payload)
  }, [result, issuedMeta, getShareableLink])

  const handleCopyLink = useCallback(() => {
    const link = getShareableLink()
    if (link) {
      navigator.clipboard.writeText(link)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }, [getShareableLink])

  const handleDownloadCertificate = useCallback(() => {
    if (!result || !issuedMeta) return
    const certData = {
      name: issuedMeta.name, course: issuedMeta.course, grade: issuedMeta.grade,
      wallet: issuedMeta.wallet, credentialType: issuedMeta.credentialType, date: issuedMeta.date,
      tokenId: result.tokenId, txHash: result.txHash, ipfsCID: result.ipfsCID, documentHash: result.documentHash,
    }
    const canvas = drawCertificateToCanvas(certData, selectedTemplate)
    const dataURL = canvas.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `CredX_Certificate_${issuedMeta.name.replace(/\s+/g, '_')}_${result.tokenId}.png`
    link.href = dataURL
    link.click()
  }, [result, issuedMeta, selectedTemplate])

  const handleViewCertificate = useCallback(() => {
    if (!result || !issuedMeta) return
    const certData = {
      name: issuedMeta.name, course: issuedMeta.course, grade: issuedMeta.grade,
      wallet: issuedMeta.wallet, credentialType: issuedMeta.credentialType, date: issuedMeta.date,
      tokenId: result.tokenId, txHash: result.txHash, ipfsCID: result.ipfsCID, documentHash: result.documentHash,
    }
    const canvas = drawCertificateToCanvas(certData, selectedTemplate)
    const dataURL = canvas.toDataURL('image/png')
    const newTab = window.open('', '_blank')
    if (newTab) {
      newTab.document.write(`<!DOCTYPE html><html><head><title>CredX Certificate — ${issuedMeta.name}</title>
        <style>*{margin:0;padding:0;box-sizing:border-box}body{background:#000;display:flex;align-items:center;justify-content:center;min-height:100vh}
        img{max-width:95vw;max-height:95vh;border-radius:12px;box-shadow:0 0 60px rgba(99,102,241,0.15)}</style></head>
        <body><img src="${dataURL}" alt="CredX Certificate" /></body></html>`)
      newTab.document.close()
    }
  }, [result, issuedMeta, selectedTemplate])

  const handleShare = useCallback(async () => {
    const shareLink = getShareableLink()
    const shareData = {
      title: `CredX Credential — ${issuedMeta?.course || 'Certificate'}`,
      text: `${issuedMeta?.name} has been issued a verified credential for "${issuedMeta?.course}" via CredX Protocol. Token #${result?.tokenId}`,
      url: shareLink,
    }
    if (navigator.share && shareLink) {
      try { await navigator.share(shareData) } catch { handleCopyLink() }
    } else { handleCopyLink() }
  }, [getShareableLink, issuedMeta, result, handleCopyLink])


  return (
    <div className="max-w-5xl mx-auto py-20 relative z-10">
      {/* Header */}
      <div className="mb-12">
        <span className="section-label">Issuance</span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mt-2 mb-3">Issue Credential</h1>
        <p className="text-white/55 max-w-lg">
          Anchor new institutional credentials to the blockchain. The document will be hashed, pinned to IPFS, and minted as a Soulbound Token.
        </p>
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* Result View                                            */}
      {/* ═══════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {result && issuedMeta && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 mb-8">
            
            {/* Visual Certificate Card */}
            <div className="card overflow-hidden">
              <div className="relative bg-gradient-to-br from-[#0a0a14] to-[#0f0f1e] p-10 sm:p-14">
                <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-teal-500/40 rounded-tl-sm" />
                <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-teal-500/40 rounded-tr-sm" />
                <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-teal-500/40 rounded-bl-sm" />
                <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-teal-500/40 rounded-br-sm" />
                <div className="absolute inset-4 border border-white/[0.03] rounded-lg pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row gap-10 lg:gap-16 items-center">
                  <div className="flex-1 text-center lg:text-left space-y-6">
                    <div className="flex items-center gap-2 justify-center lg:justify-start">
                      <div className="w-6 h-6 bg-teal-500/20 rounded flex items-center justify-center">
                        <Shield size={12} className="text-teal-400" />
                      </div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">CredX Protocol</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-white/40 mb-2">Certificate of Verification</p>
                      <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">{issuedMeta.name}</h2>
                    </div>
                    <div>
                      <p className="text-xs text-white/50 mb-1">has been awarded an on-chain credential for</p>
                      <p className="text-xl sm:text-2xl font-semibold text-teal-400">{issuedMeta.course}</p>
                      {issuedMeta.grade && issuedMeta.grade !== 'N/A' && (
                        <p className="text-sm text-white/40 mt-1">Grade: {issuedMeta.grade}</p>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/[0.04]">
                      <div><p className="text-[9px] font-semibold uppercase tracking-wider text-white/30 mb-1">Token ID</p><p className="text-sm font-mono text-white/70">#{result.tokenId}</p></div>
                      <div><p className="text-[9px] font-semibold uppercase tracking-wider text-white/30 mb-1">Type</p><p className="text-sm text-white/70">{issuedMeta.credentialType}</p></div>
                      <div><p className="text-[9px] font-semibold uppercase tracking-wider text-white/30 mb-1">Issued</p><p className="text-sm text-white/70">{issuedMeta.date}</p></div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="shrink-0 flex flex-col items-center gap-5">
                    <div className="bg-white p-4 rounded-xl shadow-lg shadow-teal-500/10">
                      <QRCodeSVG
                        value={getQRPayload() || getShareableLink() || `credx://token/${result.tokenId}`}
                        size={160} level="L" bgColor="#ffffff" fgColor="#0a0a0f"
                      />
                    </div>
                    <p className="text-[9px] text-white/15 uppercase tracking-wider text-center">Scan for full certificate</p>
                    <div className="w-full max-w-[180px] space-y-2 bg-white/[0.02] rounded-lg p-3 border border-white/[0.04]">
                      <p className="text-[8px] font-semibold uppercase tracking-widest text-teal-400/60 text-center mb-2">QR Contains</p>
                      {[
                        { k: 'Name', v: issuedMeta.name },
                        { k: 'Course', v: issuedMeta.course },
                        { k: 'Grade', v: issuedMeta.grade || 'N/A' },
                        { k: 'Token', v: `#${result.tokenId}` },
                        { k: 'Hash', v: result.documentHash ? `${result.documentHash.substring(0,10)}…` : '—' },
                        { k: 'IPFS', v: result.ipfsCID ? `${result.ipfsCID.substring(0,10)}…` : '—' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <span className="text-[8px] text-white/20 uppercase">{item.k}</span>
                          <span className="text-[9px] text-white/50 font-mono truncate max-w-[100px]">{item.v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-8 pt-6 border-t border-white/[0.04] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[9px] text-white/35 uppercase tracking-wider">Blockchain Verified • Soulbound (ERC-721)</span>
                  </div>
                  <span className="text-[9px] font-mono text-white/10 break-all">TX: {result.txHash ? `${result.txHash.substring(0, 20)}...` : '—'}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button onClick={handleViewCertificate} className="btn btn-primary py-3.5 w-full" id="view-cert-btn"><Eye size={16} /> View</button>
              <button onClick={handleDownloadCertificate} className="btn btn-primary py-3.5 w-full" id="download-cert-btn"><Download size={16} /> Download</button>
              <button onClick={handleShare} className="btn btn-outline py-3.5 w-full" id="share-cert-btn"><Share2 size={16} /> Share</button>
              <button onClick={handleCopyLink} className="btn btn-outline py-3.5 w-full" id="copy-link-btn">
                {linkCopied ? <><CheckCircle2 size={16} className="text-emerald-400" /> Copied!</> : <><Link2 size={16} /> Copy Link</>}
              </button>
            </div>

            {/* Shareable Link */}
            {getShareableLink() && (
              <div className="card p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/20 mb-2">Shareable Link</p>
                <div className="flex items-center gap-2">
                  <a href={getShareableLink()} target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-teal-400 hover:text-teal-300 transition-colors break-all flex-1">{getShareableLink()}</a>
                  <CopyButton text={getShareableLink()} />
                  <a href={getShareableLink()} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded hover:bg-white/10 transition-colors text-white/30 hover:text-white/60" title="Open"><ExternalLink size={14} /></a>
                </div>
              </div>
            )}

            <TechDetails result={result} />
            <button onClick={handleReset} className="btn btn-outline w-full" id="issue-another-btn">Issue Another Credential</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* Form (hidden when result shows)                        */}
      {/* ═══════════════════════════════════════════════════════ */}
      {!result && (
        <div className="space-y-8">

          {/* ── Template Selector ── */}
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Layout size={14} className="text-teal-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Certificate Template</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.values(TEMPLATES).map((tpl) => (
                <button
                  key={tpl.id}
                  onClick={() => setSelectedTemplate(tpl.id)}
                  className={`relative p-5 rounded-xl border-2 transition-all duration-300 text-left group ${
                    selectedTemplate === tpl.id
                      ? 'border-teal-500/50 bg-teal-500/5'
                      : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]'
                  }`}
                  id={`template-${tpl.id}`}
                >
                  {selectedTemplate === tpl.id && (
                    <div className="absolute top-3 right-3">
                      <CheckCircle2 size={16} className="text-teal-400" />
                    </div>
                  )}
                  
                  <TemplateThumbnail templateId={tpl.id} />

                  <h4 className={`font-semibold text-sm mb-0.5 ${selectedTemplate === tpl.id ? 'text-white' : 'text-white/70'}`}>
                    {tpl.name}
                  </h4>
                  <p className="text-[10px] text-white/45">{tpl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* ── Form + Upload ── */}
          <div className="card overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-5">
              
              {/* Left — Form Fields */}
              <div className="lg:col-span-3 p-8 space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-white/[0.04]">
                  <Shield size={14} className="text-teal-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Recipient Details</span>
                </div>
                
                <form onSubmit={handleMint} className="space-y-5">
                  <div>
                    <label className="label">Full Name</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input" placeholder="e.g. John Doe" id="input-name" />
                  </div>
                  <div>
                    <label className="label">Wallet Address</label>
                    <input type="text" value={formData.wallet} onChange={(e) => setFormData({...formData, wallet: e.target.value})} className="input font-mono" placeholder="0x..." id="input-wallet" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Course / Certification</label>
                      <input type="text" value={formData.course} onChange={(e) => setFormData({...formData, course: e.target.value})} className="input" placeholder="e.g. Data Science" id="input-course" />
                    </div>
                    <div>
                      <label className="label">Grade (optional)</label>
                      <input type="text" value={formData.grade} onChange={(e) => setFormData({...formData, grade: e.target.value})} className="input" placeholder="e.g. A+" id="input-grade" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Credential Type</label>
                    <select value={formData.credentialType} onChange={(e) => setFormData({...formData, credentialType: e.target.value})} className="input bg-transparent cursor-pointer" id="input-credential-type">
                      {credentialTypes.map(t => (<option key={t} value={t} className="bg-black text-white">{t}</option>))}
                    </select>
                  </div>
                </form>
              </div>

              {/* Right — File Upload + Submit */}
              <div className="lg:col-span-2 p-8 space-y-6 bg-white/[0.01] border-t lg:border-t-0 lg:border-l border-white/[0.04]">
                <div className="flex items-center gap-2 pb-4 border-b border-white/[0.04]">
                  <FileText size={14} className="text-teal-400" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Document (Optional)</span>
                </div>

                {!file ? (
                  <div onClick={() => fileInputRef.current?.click()} className="h-40 border-2 border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-white/[0.02] hover:border-white/15 transition-all" id="admin-upload-zone">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <UploadCloud size={22} className="text-white/40 mb-3" />
                    <span className="text-xs text-white/45">Attach document (PDF recommended)</span>
                  </div>
                ) : (
                  <div className="card p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-teal-500/10 flex items-center justify-center text-teal-400"><FileText size={18} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{file.name}</p>
                      <p className="text-[10px] text-white/45 font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                    <button onClick={() => { setFile(null); if (fileInputRef.current) fileInputRef.current.value = '' }} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-white/30"><XCircle size={16} /></button>
                  </div>
                )}

                {localHash && (
                  <div className="bg-white/[0.02] rounded-lg p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/40 mb-1">SHA-256</p>
                    <p className="text-[10px] font-mono text-teal-400/60 break-all">{localHash}</p>
                  </div>
                )}

                <AnimatePresence>
                  {status && (
                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className={`p-4 rounded-xl text-sm ${status.type === 'success' ? 'bg-emerald-500/5 text-emerald-400 border border-emerald-500/15' : 'bg-red-500/5 text-red-400 border border-red-500/15'}`}
                    >
                      {status.message}
                    </motion.div>
                  )}
                </AnimatePresence>

                <button onClick={handleMint} disabled={loading} className="btn btn-primary w-full py-3.5 disabled:opacity-50 disabled:cursor-not-allowed" id="mint-btn">
                  {loading ? <Loader2 className="animate-spin" size={18} /> : <>Issue Credential <ChevronRight size={16} /></>}
                </button>
                <p className="text-[10px] text-center text-white/35">This action mints a Soulbound Token and is irreversible.</p>
              </div>
            </div>
          </div>

          {/* ── Live Preview ── */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Eye size={14} className="text-teal-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Live Preview</span>
              </div>
              <span className="text-[10px] text-white/35 uppercase tracking-wider">
                {TEMPLATES[selectedTemplate]?.name} Template
              </span>
            </div>
            <LivePreview formData={formData} templateId={selectedTemplate} />
            <p className="text-[10px] text-white/35 text-center mt-4">
              This preview updates as you type. Token ID, hashes, and IPFS data will appear after issuance.
            </p>
          </div>

        </div>
      )}
    </div>
  )
}


/* ── Collapsible Technical Details ── */
const TechDetails = ({ result }) => {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full p-5 flex items-center justify-between text-left hover:bg-white/[0.02] transition-colors" id="tech-details-toggle">
        <div className="flex items-center gap-2"><Hash size={14} className="text-teal-400" /><span className="text-xs font-semibold uppercase tracking-wider text-white/30">Technical Details</span></div>
        <ChevronRight size={14} className={`text-white/15 transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-5 pb-5 pt-1 border-t border-white/[0.04]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <DetailItem label="Token ID" value={String(result.tokenId)} copyable />
                <DetailItem label="Transaction Hash" value={result.txHash} copyable />
                <DetailItem label="IPFS Metadata CID" value={result.ipfsCID} copyable accent />
                <DetailItem label="Document Hash" value={result.documentHash} copyable />
                {result.fileCID && <DetailItem label="File CID (IPFS)" value={result.fileCID} copyable accent full />}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const DetailItem = ({ label, value, copyable, accent, full }) => (
  <div className={`bg-white/[0.02] rounded-lg p-3 space-y-1 ${full ? 'sm:col-span-2' : ''}`}>
    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/20">{label}</p>
    <div className="flex items-center gap-2">
      <p className={`text-xs font-mono break-all ${accent ? 'text-teal-400/70' : 'text-white/60'}`}>{value}</p>
      {copyable && value && <CopyButton text={value} />}
    </div>
  </div>
)

export default AdminPanel
