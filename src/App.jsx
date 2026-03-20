import { useRef, useState, useCallback, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { INITIAL_SPEED } from './game/constants'
import { createInitialGameState } from './game/state'
import { useControls } from './hooks'
import { ScoreOverlay, StartScreen, NearMissFlash } from './components/ui'
import { GameScene } from './components/three'

export default function App() {
  const [started, setStarted] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [score, setScore] = useState(0)
  const [coins, setCoins] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [nearMissIntensity, setNearMissIntensity] = useState(0)

  const gameState = useRef(createInitialGameState())

  const handleNearMiss = useCallback((intensity) => {
    setNearMissIntensity(intensity)
    setTimeout(() => setNearMissIntensity(0), 150)
  }, [])

  const handleCoinCollect = useCallback(() => {
    gameState.current.coins++
    setCoins(c => c + 1)
  }, [])

  const handleCollision = useCallback(() => {
    gameState.current.gameOver = true
    setGameOver(true)
    setScore(gameState.current.score)
  }, [])

  const handleRestart = useCallback(() => {
    gameState.current = {
      ...createInitialGameState(),
      started: true,
    }
    setScore(0)
    setCoins(0)
    setGameOver(false)
  }, [])

  const startGame = useCallback(async () => {
    setCountdown(3)
    await new Promise(r => setTimeout(r, 1000))
    setCountdown(2)
    await new Promise(r => setTimeout(r, 1000))
    setCountdown(1)
    await new Promise(r => setTimeout(r, 1000))
    setCountdown(null)

    gameState.current.started = true
    gameState.current.gameOver = false
    gameState.current.score = 0
    gameState.current.coins = 0
    gameState.current.playerLane = 0
    gameState.current.speed = INITIAL_SPEED
    gameState.current.onTrain = false
    setStarted(true)
    setGameOver(false)
    setScore(0)
    setCoins(0)
  }, [])

  useControls(gameState, handleRestart)

  useEffect(() => {
    let lastScore = 0
    const scoreUpdate = () => {
      if (gameState.current.started && !gameState.current.gameOver) {
        const currentScore = gameState.current.score
        if (Math.abs(currentScore - lastScore) >= 5) {
          setScore(currentScore)
          lastScore = currentScore
        }
      }
    }

    const interval = setInterval(scoreUpdate, 200)
    return () => clearInterval(interval)
  }, [])

  return (
    <div style={{
      touchAction: 'none',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: '#000',
    }}>
      <Canvas
        style={{ width: '100%', height: '100%' }}
        camera={{ fov: 75, near: 0.1, far: 1000 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        frameloop="always"
      >
        <GameScene
          gameState={gameState}
          onCollision={handleCollision}
          onCoinCollect={handleCoinCollect}
          onNearMiss={handleNearMiss}
        />
      </Canvas>

      {started && (
        <ScoreOverlay
          score={score}
          coins={coins}
          gameOver={gameOver}
          onRestart={handleRestart}
        />
      )}

      {started && !gameOver && <NearMissFlash intensity={nearMissIntensity} />}

      {countdown !== null && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(0,0,0,0.7)',
          zIndex: 50,
        }}>
          <div style={{
            color: '#fff',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: '120px',
            fontWeight: 'bold',
            letterSpacing: '-5px',
            textShadow: '0 0 60px rgba(255,255,255,0.3)',
            animation: 'countPulse 1s ease-out',
          }}>
            {countdown}
          </div>
          <style>{`
            @keyframes countPulse {
              0% { transform: scale(1.5); opacity: 0; }
              20% { transform: scale(1); opacity: 1; }
              80% { transform: scale(1); opacity: 1; }
              100% { transform: scale(0.8); opacity: 0; }
            }
          `}</style>
        </div>
      )}

      {!started && countdown === null && (
        <StartScreen onStart={startGame} />
      )}
    </div>
  )
}
