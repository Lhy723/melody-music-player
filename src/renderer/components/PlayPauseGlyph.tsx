import React from 'react';
import UseAnimations from 'react-useanimations';
import playPause from 'react-useanimations/lib/playPause';

type PlayPauseGlyphProps = {
  isPlaying: boolean;
  ariaLabel: string;
  buttonClassName: string;
  onToggle: () => void;
  size: number;
};

export const PlayPauseGlyph = ({
  isPlaying,
  ariaLabel,
  buttonClassName,
  onToggle,
  size,
}: PlayPauseGlyphProps): React.JSX.Element => {
  const [syncToken, setSyncToken] = React.useState(0);
  const [initialReverse, setInitialReverse] = React.useState(!isPlaying);
  const visualStateRef = React.useRef(isPlaying);

  React.useEffect(() => {
    if (isPlaying === visualStateRef.current) {
      return;
    }

    setInitialReverse(!isPlaying);
    visualStateRef.current = isPlaying;
    setSyncToken((token) => token + 1);
  }, [isPlaying]);

  const handleToggle = (): void => {
    visualStateRef.current = !visualStateRef.current;
    onToggle();
  };

  return (
    <UseAnimations
      key={`play-pause-${syncToken}`}
      animation={playPause}
      size={size}
      strokeColor="currentColor"
      reverse={initialReverse}
      onClick={handleToggle}
      render={(eventProps, animationProps) => (
        <button type="button" aria-label={ariaLabel} className={buttonClassName} {...eventProps}>
          <span {...animationProps} />
        </button>
      )}
    />
  );
};
