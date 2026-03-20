export function ScoreOverlay({ score, coins, gameOver, onRestart }) {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      pointerEvents: gameOver ? 'auto' : 'none',
    }}>
      {!gameOver && (
        <div style={{
          position: 'absolute',
          top: '60px',
          right: '40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: '8px',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: '6px',
          }}>
            <span style={{
              color: 'rgba(255,255,255,0.25)',
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: '10px',
              letterSpacing: '2px',
            }}>
              DIST
            </span>
            <span style={{
              color: 'rgba(255,255,255,0.6)',
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: '24px',
              letterSpacing: '1px',
            }}>
              {score.toString().padStart(5, '0')}
            </span>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <div style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              border: '2px solid rgba(255,139,202,0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                border: '1px solid rgba(255,139,202,0.4)',
              }} />
            </div>
            <span style={{
              color: 'rgba(255,139,202,0.7)',
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: '18px',
              letterSpacing: '1px',
            }}>
              {coins.toString().padStart(3, '0')}
            </span>
          </div>
        </div>
      )}

      {gameOver && (
        <div
          onClick={onRestart}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.9)',
            cursor: 'pointer',
          }}>

          <div style={{
            color: 'rgba(255,255,255,0.5)',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: '32px',
            letterSpacing: '8px',
            marginBottom: '10px',
          }}>
            {score.toString().padStart(5, '0')}
          </div>
          <div style={{
            color: 'rgba(255,255,255,0.2)',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: '10px',
            letterSpacing: '2px',
            marginBottom: '30px',
          }}>
            METERS BEFORE INCIDENT
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '60px',
          }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              border: '2px solid rgba(255,139,202,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <div style={{
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                border: '1.5px solid rgba(255,139,202,0.35)',
              }} />
            </div>
            <span style={{
              color: 'rgba(255,139,202,0.6)',
              fontFamily: 'Impact, "Arial Black", sans-serif',
              fontSize: '24px',
              letterSpacing: '2px',
            }}>
              {coins.toString().padStart(3, '0')}
            </span>
          </div>

          <div style={{
            color: 'rgba(255,255,255,0.25)',
            fontFamily: 'Impact, "Arial Black", sans-serif',
            fontSize: '11px',
            letterSpacing: '2px',
          }}>
            TAP TO RUN AGAIN
          </div>
        </div>
      )}
    </div>
  )
}
