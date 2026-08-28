import React, { Component, ErrorInfo } from 'react';
import { DiscussionEmbed, CommentCount } from 'disqus-react';

export interface Article {
  id: string;
  title: string;
  url: string;
}

interface ArticleDiscussionProps {
  article: Article;
  shortname?: string;
  language?: string;
  onScrollToTop?: () => void;
  availableTargets?: { id: string; name: string }[];
  selectedTargetId?: string;
  onSelectTargetId?: (id: string) => void;
}

interface DiscussionErrorBoundaryProps {
  children: React.ReactNode;
  article: Article;
  shortname: string;
  key?: string;
}

interface DiscussionErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class DiscussionErrorBoundary extends Component<
  DiscussionErrorBoundaryProps,
  DiscussionErrorBoundaryState
> {
  public state: DiscussionErrorBoundaryState = { hasError: false, errorMessage: '' };
  public props: DiscussionErrorBoundaryProps;

  constructor(props: DiscussionErrorBoundaryProps) {
    super(props);
    this.props = props;
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): DiscussionErrorBoundaryState {
    return { hasError: true, errorMessage: error?.message || 'Script error.' };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('[Disqus Comms Station] Caught non-critical frame error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center flex flex-col items-center justify-center gap-3 bg-[#080b10] border border-[#00f0ff]/20 rounded text-xs font-mono">
          <span className="material-symbols-outlined text-2xl text-[#00f0ff]">
            wifi_tethering_error
          </span>
          <div className="space-y-1">
            <p className="text-[#7df4ff] font-bold">
              ORBITAL COMMS STATION // STANDBY MODE
            </p>
            <p className="text-[#b9cacb]/80 max-w-md text-[11px]">
              Disqus discussions for &ldquo;{this.props.article.title}&rdquo; (Channel: {this.props.shortname})
              can be viewed directly or reconnected below.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="px-3 py-1.5 bg-[#00f0ff]/20 hover:bg-[#00f0ff]/30 border border-[#00f0ff] text-[#7df4ff] rounded cursor-pointer transition-colors"
            >
              RECONNECT FEED
            </button>
            <a
              href={`https://${this.props.shortname}.disqus.com`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-[#10131a] hover:bg-[#151a24] border border-[#00f0ff]/30 text-[#b9cacb] hover:text-[#7df4ff] rounded transition-colors"
            >
              OPEN ON DISQUS ↗
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export class ArticleDiscussion extends Component<ArticleDiscussionProps> {
  public props: ArticleDiscussionProps;

  constructor(props: ArticleDiscussionProps) {
    super(props);
    this.props = props;
  }

  render() {
    const shortname = this.props.shortname || 'nasa-earth-command-test';
    const language = this.props.language || 'en_US';

    // Safe callbacks preventing undefined is not a function inside embed.js
    const safeCallbacks = {
      preData: () => {},
      preInit: () => {},
      onInit: () => {},
      onReady: () => {},
      afterRender: () => {},
      preReset: () => {},
      onIdentify: () => {},
      beforeComment: () => {},
      onNewComment: () => {},
      onPaginate: () => {},
    };

    const disqusConfig = {
      url: this.props.article.url,
      identifier: this.props.article.id,
      title: this.props.article.title,
      language: language === 'en_US' ? 'en' : language,
      ...safeCallbacks,
    };

    return (
      <div id="article-disqus-discussion" className="w-full flex flex-col font-mono">
        {/* Discussion Header Banner */}
        <div className="p-4 bg-[#10131a] border border-[#00f0ff]/30 rounded-t-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30 rounded flex items-center justify-center">
              <span className="material-symbols-outlined text-lg">forum</span>
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#7df4ff] tracking-wider uppercase">
                  ORBITAL DISCUSSIONS // {this.props.article.title}
                </span>
                <span className="text-[9px] bg-[#00f0ff]/15 text-[#00f0ff] px-1.5 py-0.5 rounded border border-[#00f0ff]/30">
                  {language === 'en_US' || language === 'en' ? 'en_US (English)' : language}
                </span>
              </div>
              <p className="text-[11px] text-[#b9cacb]/70 truncate max-w-lg">
                Channel: <strong className="text-[#00f0ff]">{shortname}</strong> // Thread ID:{' '}
                <strong className="text-[#7df4ff]">{this.props.article.id}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs text-[#72ff70] bg-[#72ff70]/10 border border-[#72ff70]/30 px-2.5 py-1 rounded">
              <span className="material-symbols-outlined text-sm">chat_bubble</span>
              <CommentCount
                shortname={shortname}
                config={{
                  url: this.props.article.url,
                  identifier: this.props.article.id,
                  title: this.props.article.title,
                }}
              >
                Comments
              </CommentCount>
            </div>

            {this.props.onScrollToTop && (
              <button
                type="button"
                onClick={this.props.onScrollToTop}
                title="Return to orbital globe viewscreen"
                className="flex items-center gap-1 text-xs text-[#00f0ff] hover:text-[#7df4ff] bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 border border-[#00f0ff]/30 px-2.5 py-1 rounded transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">arrow_upward</span>
                <span className="hidden sm:inline">VIEWSCREEN</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Thread Selector Tabs if provided */}
        {this.props.availableTargets && this.props.availableTargets.length > 0 && (
          <div className="px-4 py-2 bg-[#0d1117] border-x border-[#00f0ff]/20 flex items-center gap-2 overflow-x-auto text-xs">
            <span className="text-[10px] text-[#00f0ff]/70 shrink-0 uppercase tracking-wider">
              SELECT THREAD:
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => this.props.onSelectTargetId && this.props.onSelectTargetId('global')}
                className={`px-2.5 py-0.5 rounded text-[11px] whitespace-nowrap cursor-pointer transition-colors border ${
                  this.props.selectedTargetId === 'global' || !this.props.selectedTargetId
                    ? 'bg-[#00f0ff]/20 text-[#7df4ff] border-[#00f0ff]'
                    : 'bg-[#10131a] text-[#b9cacb]/80 border-[#00f0ff]/20 hover:text-[#7df4ff]'
                }`}
              >
                🌐 GLOBAL MISSION HUB
              </button>
              {this.props.availableTargets.map((target) => (
                <button
                  key={target.id}
                  type="button"
                  onClick={() =>
                    this.props.onSelectTargetId && this.props.onSelectTargetId(target.id)
                  }
                  className={`px-2.5 py-0.5 rounded text-[11px] whitespace-nowrap cursor-pointer transition-colors border ${
                    this.props.selectedTargetId === target.id
                      ? 'bg-[#00f0ff]/20 text-[#7df4ff] border-[#00f0ff]'
                      : 'bg-[#10131a] text-[#b9cacb]/80 border-[#00f0ff]/20 hover:text-[#7df4ff]'
                  }`}
                >
                  {target.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Embed Frame with Error Boundary */}
        <div className="p-4 bg-[#0b0e14] border-x border-b border-[#00f0ff]/30 rounded-b-lg min-h-[380px]">
          <DiscussionErrorBoundary
            key={`${shortname}-${this.props.article.id}`}
            article={this.props.article}
            shortname={shortname}
          >
            <DiscussionEmbed
              key={`disqus-embed-${shortname}-${this.props.article.id}`}
              shortname={shortname}
              config={disqusConfig}
            />
          </DiscussionErrorBoundary>
        </div>
      </div>
    );
  }
}

export default ArticleDiscussion;
