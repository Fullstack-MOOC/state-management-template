const makeVideo = (id, title) => ({
  id: {
    kind: 'youtube#video',
    videoId: id,
  },
  snippet: {
    title,
    description: `${title} description`,
    thumbnails: {
      default: {
        url: `https://img.youtube.com/vi/${id}/default.jpg`,
      },
    },
  },
});

const defaultVideos = [
  makeVideo('abc123', 'Space Oddity'),
  makeVideo('def456', 'Galactic Groove'),
];

const studyVideos = [
  makeVideo('ghi789', 'Lo-fi Study Beats'),
  makeVideo('jkl012', 'Deep Focus Mix'),
];

describe('Short 4 – Zustand Refactor', () => {
  beforeEach(() => {
    cy.intercept('GET', '**/youtube/v3/search**', (req) => {
      if (req.query && req.query.q && req.query.q.toLowerCase().includes('study')) {
        req.reply({ statusCode: 200, body: { items: studyVideos } });
        return;
      }
      req.reply({ statusCode: 200, body: { items: defaultVideos } });
    }).as('youtubeSearch');

    cy.visit('/');
    cy.wait('@youtubeSearch');
  });

  it('keeps the counter wired to the global store', () => {
    cy.contains('Current Count: 0').should('be.visible');
    cy.contains('button', '+').click();
    cy.contains('Current Count: 1').should('be.visible');

    cy.contains('button', '-').click().click();
    cy.contains('Current Count: -1').should('be.visible');
  });

  it('updates the video detail when selecting a different list item', () => {
    cy.get('#video-list > li').should('have.length', defaultVideos.length);

    cy.get('#video-detail').should('contain.text', defaultVideos[0].snippet.title);

    cy.get('#video-list > li').eq(1).click();

    cy.get('#video-detail')
      .should('contain.text', defaultVideos[1].snippet.title)
      .and('not.contain.text', defaultVideos[0].snippet.title);
  });

  it('requests new results when the user searches for another term', () => {
    cy.get('input').clear().type('study music{enter}');
    cy.wait('@youtubeSearch');

    cy.get('#video-list > li').first().should('contain.text', studyVideos[0].snippet.title);
    cy.get('#video-detail').should('contain.text', studyVideos[0].snippet.title);
  });
});
