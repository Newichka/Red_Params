import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { ParamEditor, Param, Model, ParamEditorRef } from './ParamEditor';

describe('ParamEditor', () => {
  const mockParams: Param[] = [
    { id: 1, name: 'Назначение', type: 'string' },
    { id: 2, name: 'Длина', type: 'string' },
    { id: 3, name: 'Ширина', type: 'string' },
  ];

  const mockModel: Model = {
    paramValues: [
      { paramId: 1, value: 'повседневное' },
      { paramId: 2, value: 'макси' },
    ],
  };

  describe('Отображение полей по params', () => {
    it('должен отображать все параметры из списка params', () => {
      const emptyModel: Model = { paramValues: [] };
      render(<ParamEditor params={mockParams} model={emptyModel} />);

      expect(screen.getByText('Назначение')).toBeInTheDocument();
      expect(screen.getByText('Длина')).toBeInTheDocument();
      expect(screen.getByText('Ширина')).toBeInTheDocument();
    });

    it('должен отображать input для каждого параметра', () => {
      const emptyModel: Model = { paramValues: [] };
      render(<ParamEditor params={mockParams} model={emptyModel} />);

      const inputs = screen.getAllByRole('textbox');
      expect(inputs).toHaveLength(3);
    });

    it('должен отображать правильные label для каждого input', () => {
      const emptyModel: Model = { paramValues: [] };
      render(<ParamEditor params={mockParams} model={emptyModel} />);

      const input1 = screen.getByLabelText('Назначение');
      const input2 = screen.getByLabelText('Длина');
      const input3 = screen.getByLabelText('Ширина');

      expect(input1).toBeInTheDocument();
      expect(input2).toBeInTheDocument();
      expect(input3).toBeInTheDocument();
    });
  });

  describe('Корректная инициализация из model.paramValues', () => {
    it('должен инициализировать значения из model.paramValues', () => {
      render(<ParamEditor params={mockParams} model={mockModel} />);

      const input1 = screen.getByLabelText('Назначение');
      const input2 = screen.getByLabelText('Длина');

      expect(input1).toHaveValue('повседневное');
      expect(input2).toHaveValue('макси');
    });

    it('должен инициализировать пустым значением параметры, отсутствующие в model.paramValues', () => {
      render(<ParamEditor params={mockParams} model={mockModel} />);

      const input3 = screen.getByLabelText('Ширина');
      expect(input3).toHaveValue('');
    });

    it('должен корректно обрабатывать пустую модель', () => {
      const emptyModel: Model = { paramValues: [] };
      render(<ParamEditor params={mockParams} model={emptyModel} />);

      const inputs = screen.getAllByRole('textbox');
      inputs.forEach((input) => {
        expect(input).toHaveValue('');
      });
    });

    it('должен игнорировать значения из model.paramValues для несуществующих параметров', () => {
      const modelWithExtraValues: Model = {
        paramValues: [
          { paramId: 1, value: 'значение1' },
          { paramId: 999, value: 'несуществующий параметр' },
        ],
      };
      render(<ParamEditor params={mockParams} model={modelWithExtraValues} />);

      const input1 = screen.getByLabelText('Назначение');
      expect(input1).toHaveValue('значение1');
    });
  });

  describe('Корректный результат getModel() после изменений', () => {
    it('должен возвращать полную структуру Model через getModel()', () => {
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={mockModel} />);

      const result = ref.current?.getModel();
      expect(result).toBeDefined();
      expect(result).toHaveProperty('paramValues');
      expect(Array.isArray(result?.paramValues)).toBe(true);
    });

    it('должен возвращать все параметры в getModel(), включая пустые', () => {
      const emptyModel: Model = { paramValues: [] };
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={emptyModel} />);

      const result = ref.current?.getModel();
      expect(result?.paramValues).toHaveLength(3);
      expect(result?.paramValues).toEqual(
        expect.arrayContaining([
          { paramId: 1, value: '' },
          { paramId: 2, value: '' },
          { paramId: 3, value: '' },
        ])
      );
    });

    it('должен возвращать актуальные значения после изменения', async () => {
      const user = userEvent.setup();
      const emptyModel: Model = { paramValues: [] };
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={emptyModel} />);

      const input1 = screen.getByLabelText('Назначение');
      await user.clear(input1);
      await user.type(input1, 'новое значение');

      await waitFor(() => {
        const result = ref.current?.getModel();
        const paramValue = result?.paramValues.find((pv) => pv.paramId === 1);
        expect(paramValue?.value).toBe('новое значение');
      });
    });

    it('должен возвращать все измененные значения корректно', async () => {
      const user = userEvent.setup();
      const emptyModel: Model = { paramValues: [] };
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={emptyModel} />);

      const input1 = screen.getByLabelText('Назначение');
      const input2 = screen.getByLabelText('Длина');
      const input3 = screen.getByLabelText('Ширина');

      await user.type(input1, 'значение1');
      await user.type(input2, 'значение2');
      await user.type(input3, 'значение3');

      await waitFor(() => {
        const result = ref.current?.getModel();
        expect(result?.paramValues).toHaveLength(3);
        expect(result?.paramValues).toEqual(
          expect.arrayContaining([
            { paramId: 1, value: 'значение1' },
            { paramId: 2, value: 'значение2' },
            { paramId: 3, value: 'значение3' },
          ])
        );
      });
    });

    it('должен обновлять getModel() при изменении значения', async () => {
      const user = userEvent.setup();
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={mockModel} />);

      const input1 = screen.getByLabelText('Назначение');
      expect(input1).toHaveValue('повседневное');

      await user.clear(input1);
      await user.type(input1, 'измененное значение');

      await waitFor(() => {
        const result = ref.current?.getModel();
        const paramValue = result?.paramValues.find((pv) => pv.paramId === 1);
        expect(paramValue?.value).toBe('измененное значение');
      });
    });

    it('должен сохранять порядок параметров в getModel()', () => {
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={mockParams} model={mockModel} />);

      const result = ref.current?.getModel();
      const paramIds = result?.paramValues.map((pv) => pv.paramId);
      expect(paramIds).toEqual([1, 2, 3]);
    });
  });

  describe('Дополнительные тесты', () => {
    it('должен корректно обрабатывать пустой массив params', () => {
      const emptyModel: Model = { paramValues: [] };
      render(<ParamEditor params={[]} model={emptyModel} />);

      const inputs = screen.queryAllByRole('textbox');
      expect(inputs).toHaveLength(0);
    });

    it('должен корректно работать с одним параметром', () => {
      const singleParam: Param[] = [{ id: 1, name: 'Тест', type: 'string' }];
      const model: Model = { paramValues: [{ paramId: 1, value: 'тестовое значение' }] };
      const ref = React.createRef<ParamEditorRef>();
      render(<ParamEditor ref={ref} params={singleParam} model={model} />);

      const result = ref.current?.getModel();
      expect(result?.paramValues).toHaveLength(1);
      expect(result?.paramValues[0]).toEqual({ paramId: 1, value: 'тестовое значение' });
    });
  });
});
