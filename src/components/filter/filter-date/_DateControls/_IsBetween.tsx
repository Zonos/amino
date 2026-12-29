import { useEffect, useMemo } from 'react';

import dayjs from 'dayjs';

import { TranslateAminoText as Translate } from 'src/components/__amino__/TranslateAminoText';
import {
  type _DateControlProps,
  DateControlsWrapper,
  defaultDateFormat,
  formatDate,
} from 'src/components/filter/filter-date/DateControlsWrapper';
import { InputSimple } from 'src/components/input/input-simple/InputSimple';
import { Text } from 'src/components/text/Text';

/** Inclusive */
export const IsBetween = ({
  onChange,
  onChangeFilterText,
  value,
}: _DateControlProps) => {
  const { dateBegin, dateEnd } = useMemo(
    () => ({
      dateBegin: value.dateBegin || dayjs().format(defaultDateFormat),
      dateEnd: value.dateEnd || dayjs().format(defaultDateFormat),
    }),
    [value],
  );

  const displayDateEnd = dateEnd;
  const displayDateBegin = dateBegin;
  const handleChangeDateBegin = (val: string) => {
    onChange({
      dateBegin: val,
      dateEnd,
      lastCount: 5,
      lastUnit: 'days',
    });
  };

  const handleChangeDateEnd = (val: string) => {
    onChange({
      dateBegin,
      dateEnd: val,
      lastCount: 5,
      lastUnit: 'days',
    });
  };

  useEffect(() => {
    const filterText = `${formatDate(displayDateBegin)} - ${formatDate(
      displayDateEnd,
    )}`;
    onChangeFilterText(filterText);
  }, [onChangeFilterText, displayDateEnd, displayDateBegin]);

  useEffect(() => {
    onChange({
      dateBegin,
      dateEnd,
      lastCount: 5,
      lastUnit: 'days',
    });
  }, [dateEnd, dateBegin, onChange]);

  return (
    <DateControlsWrapper>
      <InputSimple
        onChange={ev => handleChangeDateBegin(ev.target.value)}
        size="sm"
        type="date"
        value={displayDateBegin}
      />
      <Text type="label">
        <Translate text="and --context: 'and' text falls between two dates" />
      </Text>
      <InputSimple
        onChange={ev => handleChangeDateEnd(ev.target.value)}
        size="sm"
        type="date"
        value={displayDateEnd}
      />
    </DateControlsWrapper>
  );
};
