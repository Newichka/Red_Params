import React, { useState, useEffect, useCallback } from 'react';

// ==================== Типы ====================

/**
 * Тип параметра
 */
export type ParamType = 'string';

/**
 * Компонент для отображения параметра
 */
export type ParamComponent = 'Input';

/**
 * Параметр модели
 */
export interface Param {
  id: number;
  name: string;
  type: ParamType;
}

/**
 * Значение параметра в модели
 */
export interface ParamValue {
  paramId: number;
  value: string;
}

/**
 * Модель с параметрами
 */
export interface Model {
  paramValues: ParamValue[];
}

/**
 * Пропсы для компонента редактора параметров
 */
export interface ParamEditorProps {
  params: Param[];
  model: Model;
}

/**
 * Результат работы редактора параметров
 */
export interface ParamEditorRef {
  getModel: () => Model;
}

// ==================== Компоненты для типов параметров ====================

/**
 * Базовый интерфейс для компонентов параметров
 */
interface ParamInputProps {
  value: string;
  onChange: (value: string) => void;
  param: Param;
}

/**
 * Компонент для текстового ввода
 */
const StringInput: React.FC<ParamInputProps> = ({ value, onChange, param }) => {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={`Введите значение для ${param.name}`}
      aria-label={param.name}
      style={{
        padding: '8px 12px',
        border: '1px solid #ccc',
        borderRadius: '4px',
        fontSize: '14px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    />
  );
};

/**
 * Реестр компонентов для типов параметров
 * Расширяемая архитектура: легко добавить новые типы
 */
const ParamComponentRegistry: Record<
  ParamType,
  Record<ParamComponent, React.FC<ParamInputProps>>
> = {
  string: {
    Input: StringInput,
  },
};

// ==================== Основной компонент редактора ====================

/**
 * Компонент редактора параметров
 * Позволяет редактировать структуру Model на основе списка params
 */
export const ParamEditor = React.forwardRef<ParamEditorRef, ParamEditorProps>(
  ({ params, model }, ref) => {
    // Состояние значений параметров
    const [paramValues, setParamValues] = useState<Map<number, string>>(() => {
      const initialValues = new Map<number, string>();
      // Инициализация из model.paramValues
      model.paramValues.forEach((pv) => {
        initialValues.set(pv.paramId, pv.value);
      });
      // Инициализация отсутствующих параметров пустыми значениями
      params.forEach((param) => {
        if (!initialValues.has(param.id)) {
          initialValues.set(param.id, '');
        }
      });
      return initialValues;
    });

    // Обновление состояния при изменении props
    useEffect(() => {
      const newValues = new Map<number, string>();
      model.paramValues.forEach((pv) => {
        newValues.set(pv.paramId, pv.value);
      });
      params.forEach((param) => {
        if (!newValues.has(param.id)) {
          newValues.set(param.id, paramValues.get(param.id) || '');
        }
      });
      setParamValues(newValues);
    }, [model, params]);

    // Обработчик изменения значения параметра
    const handleParamChange = useCallback((paramId: number, value: string) => {
      setParamValues((prev) => {
        const next = new Map(prev);
        next.set(paramId, value);
        return next;
      });
    }, []);

    // Метод для получения полной структуры Model
    const getModel = useCallback((): Model => {
      const paramValuesArray: ParamValue[] = Array.from(paramValues.entries()).map(
        ([paramId, value]) => ({
          paramId,
          value,
        })
      );
      return {
        paramValues: paramValuesArray,
      };
    }, [paramValues]);

    // Экспозиция метода getModel через ref
    React.useImperativeHandle(ref, () => ({
      getModel,
    }));

    // Рендеринг компонента для параметра
    const renderParamComponent = (param: Param) => {
      const value = paramValues.get(param.id) || '';
      const Component = ParamComponentRegistry[param.type]?.Input;

      if (!Component) {
        console.warn(`Компонент Input не найден для типа ${param.type}`);
        return null;
      }

      return (
        <Component
          key={param.id}
          param={param}
          value={value}
          onChange={(newValue) => handleParamChange(param.id, newValue)}
        />
      );
    };

    return (
      <div
        style={{
          padding: '20px',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <h2 style={{ marginBottom: '20px', fontSize: '24px', fontWeight: 'bold' }}>
          Редактор параметров
        </h2>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {params.map((param) => (
            <div
              key={param.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <label
                htmlFor={`param-${param.id}`}
                style={{
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#333',
                }}
              >
                {param.name}
              </label>
              {renderParamComponent(param)}
            </div>
          ))}
        </div>
      </div>
    );
  }
);

ParamEditor.displayName = 'ParamEditor';
