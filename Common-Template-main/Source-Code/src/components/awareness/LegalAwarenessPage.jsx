import {
  BookOpenIcon,
  FileSearchIcon,
  CheckSquareIcon,
  ShieldCheckIcon,
  FileTextIcon,
  LandmarkIcon,
  AwardIcon,
} from '../common/Icons';
import IndiaConsumerRights from './IndiaConsumerRights';
import ComplaintGuidance from './ComplaintGuidance';
import LegalRightsHub from './LegalRightsHub';
import FinePrintAnalyzer from './FinePrintAnalyzer';
import PreBuyChecklist from './PreBuyChecklist';
import ConsumerQuiz from './ConsumerQuiz';

const SUB_SECTIONS = [
  { id: 'india-rights', label: 'India Consumer Rights', Icon: ShieldCheckIcon },
  { id: 'complaints', label: 'Complaint Guidance', Icon: FileTextIcon },
  { id: 'rights', label: 'Smart Shopping Guides', Icon: BookOpenIcon },
  { id: 'scanner', label: 'Fine-Print Scanner', Icon: FileSearchIcon },
  { id: 'checklist', label: 'Pre-Buy Checklist', Icon: CheckSquareIcon },
  { id: 'quiz', label: 'Awareness Quiz', Icon: AwardIcon },
];

export default function LegalAwarenessPage({
  activeSubTab,
  onSelectSubTab,
  topics,
  bookmarks,
  onToggleBookmark,
  onSelectTopic,
  checkedIds,
  onToggleChecklist,
  onResetChecklist,
  onGoToResources,
  quizBestScore,
  onSaveQuizBestScore,
}) {
  return (
    <div>
      <div className="subnav-bar">
        <div className="container subnav-inner">
          <div>
            <strong>Consumer Legal Awareness</strong>
            <span className="subnav-hint">
              Explore Indian consumer rights, complaint guidance, smart shopping guides, the
              fine-print scanner, and the pre-buy checklist.
            </span>
          </div>

          <div className="subnav-pills" role="tablist" aria-label="Legal awareness tools">
            {SUB_SECTIONS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeSubTab === id}
                className={`subnav-pill ${activeSubTab === id ? 'active' : ''}`}
                onClick={() => onSelectSubTab(id)}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}

            {onGoToResources ? (
              <button type="button" className="subnav-pill" onClick={onGoToResources}>
                <LandmarkIcon size={15} />
                <span>Legal Resources</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="container">
        {activeSubTab === 'india-rights' ? (
          <IndiaConsumerRights
            onOpenComplaints={() => onSelectSubTab('complaints')}
            onOpenResources={onGoToResources}
          />
        ) : null}

        {activeSubTab === 'complaints' ? (
          <ComplaintGuidance onOpenResources={onGoToResources} />
        ) : null}

        {activeSubTab === 'rights' ? (
          <LegalRightsHub
            topics={topics}
            bookmarks={bookmarks}
            onToggleBookmark={onToggleBookmark}
            onSelectTopic={onSelectTopic}
          />
        ) : null}

        {activeSubTab === 'scanner' ? <FinePrintAnalyzer /> : null}

        {activeSubTab === 'checklist' ? (
          <PreBuyChecklist
            checkedIds={checkedIds}
            onToggleItem={onToggleChecklist}
            onReset={onResetChecklist}
          />
        ) : null}

        {activeSubTab === 'quiz' ? (
          <ConsumerQuiz bestScore={quizBestScore} onSaveBestScore={onSaveQuizBestScore} />
        ) : null}
      </div>
    </div>
  );
}
