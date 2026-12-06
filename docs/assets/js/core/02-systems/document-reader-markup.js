/* Canonical reading navigation and progress structure; text stays consumer-owned. */
export function readingNavigation({browseLabel,hideLabel,links,escape:e}){
 return `<aside class="document-reader__sidebar"><button class="document-reader__navigation-toggle" type="button" data-reader-nav-toggle data-show-label="${e(browseLabel)}" data-hide-label="${e(hideLabel)}" aria-expanded="true" aria-controls="reader-navigation"><span data-reader-nav-label>${e(browseLabel)}</span><img data-monochrome="true" class="ui-icon-theme-aware" src="/registry/icons/public/assets/core/navigation/chevron/chevron-down.svg" alt=""></button><div id="reader-navigation" data-reader-navigation>${links}</div></aside>`;
}
export function readingProgress(label,escape){
 return `<aside class="document-reader__toc"><div class="document-reader__progress" data-reading-progress role="progressbar" aria-hidden="true" aria-label="${escape(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="document-reader__progress-thumb" data-reading-thumb></span></div></aside>`;
}
