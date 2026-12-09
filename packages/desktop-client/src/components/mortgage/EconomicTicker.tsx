import React from 'react';

import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

import { useEconomicData } from '#hooks/useEconomicData';

type EconomicItemProps = {
  label: string;
  value: string;
  description?: string;
  change?: number;
  changeLabel?: string;
};

function EconomicItem({
  label,
  value,
  description,
  change,
  changeLabel,
}: EconomicItemProps) {
  return (
    <View style={{ flex: 1, minWidth: 160, gap: 6 }}>
      <Text
        style={{
          fontSize: 13,
          color: theme.pageTextSubdued,
        }}
      >
        {label}
      </Text>

      <Text style={{ fontSize: 26, fontWeight: 700 }}>
        {value}
      </Text>

      {change !== undefined && (
        <Text
          style={{
            fontSize: 13,
            color:
              change > 0
                ? '#16a34a'
                : change < 0
                  ? theme.errorText
                  : theme.pageTextSubdued,
          }}
        >
          {change > 0 ? '▲' : change < 0 ? '▼' : '–'}{' '}
          {Math.abs(change).toFixed(2)}% {changeLabel}
        </Text>
      )}

      {description && (
        <Text
          style={{
            fontSize: 12,
            color: theme.pageTextSubdued,
          }}
        >
          {description}
        </Text>
      )}
    </View>
  );
}

export function EconomicTicker() {
  const { data, loading, error } = useEconomicData();

  if (loading && !data) {
    return (
      <Text style={{ color: theme.pageTextSubdued }}>
        טוען נתונים כלכליים...
      </Text>
    );
  }

  if (!data) {
    return (
      <Text style={{ color: theme.errorText }}>
        לא ניתן לטעון נתונים כלכליים כרגע.
      </Text>
    );
  }

  const updatedAt = new Date(data.updatedAt).toLocaleString(
    'he-IL',
    { timeZone: 'Asia/Jerusalem' },
  );

  const nextDecision = new Date(
    data.interest.nextDecision,
  ).toLocaleDateString('he-IL', {
    timeZone: 'Asia/Jerusalem',
  });

  return (
    <View
      style={{
        gap: 16,
        padding: 20,
        borderRadius: 10,
        border: `1px solid ${theme.pageTextSubdued}`,
        direction: 'rtl',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: 600 }}>
          נתונים כלכליים
        </Text>

        <Text
          style={{
            fontSize: 12,
            color: theme.pageTextSubdued,
          }}
        >
          עדכון נתונים: {updatedAt}
        </Text>
      </View>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: 24,
        }}
      >
        <EconomicItem
          label="ריבית בנק ישראל"
          value={`${data.interest.bankRate.toFixed(2)}%`}
          description={`החלטה הבאה: ${nextDecision}`}
        />

        <EconomicItem
          label="ריבית הפריים"
          value={`${data.interest.primeRate.toFixed(2)}%`}
          description="ריבית בנק ישראל + 1.5%"
        />

        <EconomicItem
          label="שער הדולר"
          value={`₪${data.dollar.rate.toFixed(3)}`}
          change={data.dollar.change}
        />

        <EconomicItem
          label="מדד המחירים לצרכן"
          value={data.cpi.value.toFixed(1)}
          change={data.cpi.monthlyChange}
          changeLabel="חודשי"
          description={`${data.cpi.monthName} ${data.cpi.year} | שינוי שנתי: ${data.cpi.yearlyChange.toFixed(2)}%`}
        />
      </View>

      {error && (
        <Text style={{ color: theme.errorText, fontSize: 12 }}>
          לא ניתן לרענן את הנתונים. מוצגים הנתונים האחרונים
          שנשמרו.
        </Text>
      )}

      <Text
        style={{
          fontSize: 11,
          color: theme.pageTextSubdued,
        }}
      >
        מקורות: בנק ישראל והלשכה המרכזית לסטטיסטיקה
      </Text>
    </View>
  );
}
