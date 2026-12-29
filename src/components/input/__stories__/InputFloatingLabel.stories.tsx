import { useState } from 'react';

import type { Meta, StoryFn } from '@storybook/react-webpack5';

import {
  InputFloatingLabel,
  type InputFloatingLabelProps,
} from 'src/components/input/InputFloatingLabel';
import { HStack } from 'src/components/stack/HStack';
import { VStack } from 'src/components/stack/VStack';
import { Text } from 'src/components/text/Text';
import { Tooltip } from 'src/components/tooltip/Tooltip';
import { BagIcon } from 'src/icons/BagIcon';
import { CubeIcon } from 'src/icons/CubeIcon';
import { FlagIcon } from 'src/icons/flag-icon/FlagIcon';
import { InfoIcon } from 'src/icons/InfoIcon';
import { SearchIcon } from 'src/icons/SearchIcon';

const InputMeta: Meta = {
  argTypes: {
    prefix: {
      mapping: {
        'No prefix': null,
        'With icon': <CubeIcon size={20} />,
        'With text': 'USD',
      },
      options: ['No prefix', 'With text', 'With icon'],
    },
    suffix: {
      mapping: {
        'No suffix': null,
        'With icon': <CubeIcon size={20} />,
        'With text': 'USD',
      },
      options: ['No suffix', 'With text', 'With icon'],
    },
  },
  component: InputFloatingLabel,
  parameters: {
    design: {
      type: 'figma',
      url: 'https://www.figma.com/file/WnKnmG7L3Q74hqPsw4rbEE/Amino-2.0?node-id=243%3A7661&mode=dev',
    },
    docs: {
      description: {
        component:
          'Not part of the standard Zonos design system. Use `InputSimple` by default, and only use this where a floating label is specifically needed.',
      },
    },
  },
};

export default InputMeta;

const Template: StoryFn<InputFloatingLabelProps> = ({
  value: _value,
  ...props
}) => {
  const [value, setValue] = useState(_value);
  return (
    <VStack>
      <InputFloatingLabel
        {...props}
        onChange={e => setValue(e.target.value)}
        value={value}
      />
      <InputFloatingLabel
        {...props}
        onChange={e => setValue(e.target.value)}
        placeholder="Placeholder text"
        value=""
      />
      <InputFloatingLabel
        {...props}
        disabled
        onChange={e => setValue(e.target.value)}
        value={value}
      />
      <InputFloatingLabel
        {...props}
        label={undefined}
        onChange={e => setValue(e.target.value)}
        value={value}
      />
      <Text type="bold-subheader">
        Value: <Text type="code">{value || '--'}</Text>
      </Text>
    </VStack>
  );
};

export const BasicInput = Template.bind({});
BasicInput.args = {
  label: 'Example input',
  value: 'Awesome',
};

export const PasswordInput = Template.bind({});
PasswordInput.args = {
  label: 'Example input',
  type: 'password',
  value: 'Awesome',
};

export const NumberInput = Template.bind({});
NumberInput.args = {
  label: 'Example input',
  type: 'number',
  value: '123',
};

export const OnSameLine: StoryFn<InputFloatingLabelProps> = ({ size }) => {
  const [value, setValue] = useState('');
  const [number, setNumber] = useState(0);

  return (
    <HStack>
      <InputFloatingLabel
        label="Text"
        onChange={e => setValue(e.target.value)}
        size={size}
        type="text"
        value={value}
      />
      <InputFloatingLabel
        label="Number"
        onChange={e => setNumber(e.target.valueAsNumber)}
        size={size}
        type="number"
        value={number.toString()}
      />
    </HStack>
  );
};

export const DateInput = Template.bind({});
DateInput.args = {
  label: 'Date input',
  type: 'date',
  value: '1995-09-08',
};

export const DateInputClamped = Template.bind({});
DateInputClamped.args = {
  label: 'Date input with range',
  max: new Date('2009-01-18').toISOString().split('T')[0],
  min: new Date('2009-01-10').toISOString().split('T')[0],
  placeholder: 'placeholder',
  type: 'date',
};

export const DateTimeInput = Template.bind({});
DateTimeInput.args = {
  label: 'Datetime input',
  placeholder: 'placeholder',
  type: 'datetime-local',
  value: '1995-09-08 09:21:00',
};

export const DateTimeInputClamped = Template.bind({});
DateTimeInputClamped.args = {
  label: 'Datetime input with range',
  max: new Date('2009-01-18T03:50:00').toISOString().slice(0, -1),
  min: new Date('2009-01-10T03:24:00').toISOString().slice(0, -1),
  placeholder: 'placeholder',
  type: 'datetime-local',
  value: '2009-01-13 09:21:00',
};

export const TimeInput = Template.bind({});
TimeInput.args = {
  label: 'Time input',
  type: 'time',
  value: '09:21:00',
};

export const InputWithHelpText = Template.bind({});
InputWithHelpText.args = {
  helpText: "This is the input's help text",
  label: 'Example input',
  value: 'Magnificent',
};

export const InputWithError = Template.bind({});
InputWithError.args = {
  error: true,
  label: 'Example input',
  value: 'Magnificent',
};

export const InputWithErrorAndHelpText = Template.bind({});
InputWithErrorAndHelpText.args = {
  error: true,
  helpText: 'This is an error',
  label: 'Example input',
  value: 'Magnificent',
};

export const Prefix = Template.bind({});
Prefix.args = {
  label: 'Example input',
  prefix: <BagIcon />,
  value: '5 lbs of Chicken',
};

export const PrefixAndValuePrefix = Template.bind({});
PrefixAndValuePrefix.args = {
  label: 'Phone number',
  prefix: <BagIcon />,
  value: '435-229-9136',
  valuePrefix: '+1-383',
};

export const Suffix = Template.bind({});
Suffix.args = {
  label: 'Example input',
  suffix: <FlagIcon code="AI" iconScale="large" />,
};

export const DynamicErrorAndHelpText: StoryFn<InputFloatingLabelProps> = ({
  value: _value,
  ...props
}) => {
  const [value, setValue] = useState(_value);
  const hasError = value?.length === 0;
  return (
    <VStack>
      <InputFloatingLabel
        {...props}
        error={hasError}
        helpText={hasError ? 'This field is required' : 'Enter some stuff'}
        onChange={e => setValue(e.target.value)}
        value={value}
      />
      <Text type="bold-subheader">
        Value: <Text type="code">{value || '--'}</Text>
      </Text>
    </VStack>
  );
};

export const LabelWithTooltip: StoryFn<InputFloatingLabelProps> = ({
  value: _value,
  ...props
}) => {
  const [value, setValue] = useState(_value);
  const [emptyValue, setEmptyValue] = useState('');
  const labelNode = (
    <span className="inline-flex items-center gap-1 align-middle">
      HS code
      <Tooltip title="Harmonized System code used by customs to classify goods.">
        <InfoIcon color="gray600" inlineBlock size={12} />
      </Tooltip>
    </span>
  );
  return (
    <VStack>
      <InputFloatingLabel
        {...props}
        label={labelNode}
        onChange={e => setValue(e.target.value)}
        value={value}
      />
      <InputFloatingLabel
        {...props}
        label={labelNode}
        onChange={e => setEmptyValue(e.target.value)}
        placeholder="Enter HS code"
        value={emptyValue}
      />
      <InputFloatingLabel
        {...props}
        disabled
        label={labelNode}
        onChange={() => {}}
        value="9503.00"
      />
    </VStack>
  );
};
LabelWithTooltip.args = {
  value: '9503.00',
};

export const Search: StoryFn<InputFloatingLabelProps> = ({
  value: _value,
  ...props
}) => {
  const [value, setValue] = useState(_value);

  return (
    <VStack>
      <InputFloatingLabel
        {...props}
        onChange={e => setValue(e.target.value)}
        placeholder="Search..."
        prefix={<SearchIcon color="gray600" size={24} />}
        value={value}
      />
      <Text type="bold-subheader">
        Value: <Text type="code">{value || '--'}</Text>
      </Text>
    </VStack>
  );
};
