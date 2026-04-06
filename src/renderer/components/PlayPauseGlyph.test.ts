import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PlayPauseGlyph } from './PlayPauseGlyph';

test('renders play as visible state when paused', () => {
  const html = renderToStaticMarkup(
    React.createElement(PlayPauseGlyph, {
      isPlaying: false,
      size: 18,
      ariaLabel: 'Play',
      buttonClassName: 'play-button',
      onToggle: () => undefined,
    })
  );

  assert.match(html, /<button(?=[^>]*class="play-button")(?=[^>]*aria-label="Play")[^>]*>/);
  assert.match(html, /<span[^>]*style="[^"]*width:18px;[^"]*height:18px/);
});

test('renders pause as visible state when playing', () => {
  const html = renderToStaticMarkup(
    React.createElement(PlayPauseGlyph, {
      isPlaying: true,
      size: 18,
      ariaLabel: 'Pause',
      buttonClassName: 'play-button',
      onToggle: () => undefined,
    })
  );

  assert.match(html, /<button(?=[^>]*class="play-button")(?=[^>]*aria-label="Pause")[^>]*>/);
  assert.match(html, /<span[^>]*style="[^"]*width:18px;[^"]*height:18px/);
});
