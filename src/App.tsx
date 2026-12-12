import { useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { useCallSheetDraft } from '@/hooks/useCallSheetDraft'
import { extractShareTokenFromHash } from '@/lib/sharing'
import { ShareDialog } from '@/components/callsheet/ShareDialog'
import { AppHeader } from '@/components/layout/AppHeader'
import { EditorPage } from '@/pages/EditorPage'
import { PreviewPage } from '@/pages/PreviewPage'
import { SharedCallSheetPage } from '@/pages/SharedCallSheetPage'

function EditorWorkspace() {
  const location = useLocation()
  const navigate = useNavigate()
  const isPreview = location.pathname === '/preview'

  const {
    callSheet,
    saveState,
    saveError,
    corruptRecovered,
    dismissCorruptNotice,
    updateShootDetails,
    addScene,
    updateScene,
    deleteScene,
    restoreScene,
    addCastMember,
    updateCastMember,
    deleteCastMember,
    restoreCastMember,
    resetToBlank,
    loadSample,
  } = useCallSheetDraft()

  const [shareOpen, setShareOpen] = useState(false)
  const [forceShowErrors, setForceShowErrors] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [location.pathname])

  const handlePrint = () => {
    window.print()
  }

  const handleFixInEditor = () => {
    setForceShowErrors(true)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#20211F]">
      <AppHeader
        productionName={callSheet.shootDetails.productionName}
        saveState={saveState}
        updatedAt={callSheet.updatedAt}
        isPreview={isPreview}
        onOpenShare={() => setShareOpen(true)}
        onNavigatePreview={() => navigate('/preview')}
        onPrint={handlePrint}
      />

      <Routes>
        <Route
          path="/"
          element={
            <EditorPage
              callSheet={callSheet}
              saveState={saveState}
              saveError={saveError}
              corruptRecovered={corruptRecovered}
              onDismissCorruptNotice={dismissCorruptNotice}
              onUpdateShootDetails={updateShootDetails}
              onAddScene={addScene}
              onUpdateScene={updateScene}
              onDeleteScene={deleteScene}
              onRestoreScene={restoreScene}
              onAddCastMember={addCastMember}
              onUpdateCastMember={updateCastMember}
              onDeleteCastMember={deleteCastMember}
              onRestoreCastMember={restoreCastMember}
              onResetToBlank={() => {
                setForceShowErrors(false)
                resetToBlank()
              }}
              onLoadSample={() => {
                setForceShowErrors(false)
                loadSample()
              }}
              onPreview={() => navigate('/preview')}
              forceShowErrors={forceShowErrors}
            />
          }
        />
        <Route
          path="/preview"
          element={
            <PreviewPage
              callSheet={callSheet}
              onBackToEditor={() => navigate('/')}
              onOpenShare={() => setShareOpen(true)}
              onPrint={handlePrint}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        callSheet={callSheet}
        onFixInEditor={handleFixInEditor}
      />
    </div>
  )
}

export function App() {
  const [hash, setHash] = useState(() =>
    typeof window !== 'undefined' ? window.location.hash : '',
  )

  useEffect(() => {
    const onHashChange = () => {
      setHash(window.location.hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const isSharedMode = extractShareTokenFromHash(hash) !== null

  const handleExitSharedMode = () => {
    window.history.replaceState(null, '', '/')
    setHash('')
  }

  return (
    <MotionConfig reducedMotion="user">
      {isSharedMode ? (
        <SharedCallSheetPage
          hash={hash}
          onExitSharedMode={handleExitSharedMode}
        />
      ) : (
        <BrowserRouter>
          <EditorWorkspace />
        </BrowserRouter>
      )}
    </MotionConfig>
  )
}

export default App
