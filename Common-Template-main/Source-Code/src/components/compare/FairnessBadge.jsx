import { getFairnessTier } from '../../utils/compareHelpers';
import { ShieldCheckIcon, AlertTriangleIcon, InfoIcon } from '../common/Icons';

export default function FairnessBadge({ score }) {
  const tier = getFairnessTier(score);
  const Icon =
    tier.variant === 'safe'
      ? ShieldCheckIcon
      : tier.variant === 'warn'
        ? InfoIcon
        : AlertTriangleIcon;

  return (
    <span className={`badge badge-${tier.variant}`}>
      <Icon size={14} />
      <span>
        {score}/100 · {tier.label}
      </span>
    </span>
  );
}
