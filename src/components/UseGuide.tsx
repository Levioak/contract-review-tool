import React, { useState } from 'react';
import { Modal, Typography, Divider, Row, Col, Tag } from 'antd';
import { QuestionCircleOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n';

const { Title, Paragraph, Text } = Typography;

const categoryList = [
  { cat: '付款条款', color: '#F5222D' },
  { cat: '价格条款', color: '#FA8C16' },
  { cat: '违约条款', color: '#F5222D' },
  { cat: '交付验收', color: '#1890FF' },
  { cat: '知识产权', color: '#722ED1' },
  { cat: '保密条款', color: '#13C2C2' },
  { cat: '质保条款', color: '#EB2F96' },
  { cat: '税务条款', color: '#FA8C16' },
  { cat: '管辖争议', color: '#2FC25B' },
  { cat: '不可抗力', color: '#3436C7' },
  { cat: '国际合规', color: '#CF1322' },
  { cat: '数据隐私', color: '#1D39C4' },
  { cat: '跨境税务', color: '#FA8C16' },
  { cat: '合同管理', color: '#08979C' },
  { cat: '国际贸易', color: '#389E0D' },
  { cat: '服务与SLA', color: '#D4380D' },
  { cat: '管辖争议(国际)', color: '#2FC25B' },
];

const noteKeys = ['guide.note1', 'guide.note2', 'guide.note3', 'guide.note4', 'guide.note5'];

const UseGuide: React.FC = () => {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  return (
    <>
      <a onClick={() => setVisible(true)} style={{ fontSize: 13 }}>
        <QuestionCircleOutlined /> {t('guide.trigger')}
      </a>
      <Modal
        title={t('guide.title')}
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        width={680}
      >
        <Typography>
          <Title level={5}>{t('guide.intro.title')}</Title>
          <Paragraph>
            {t('guide.intro.before')}<Text strong>{t('guide.intro.strong')}</Text>{t('guide.intro.after')}
          </Paragraph>

          <Divider />

          <Title level={5}>{t('guide.steps.title')}</Title>
          <Paragraph>
            <Text strong>{t('guide.step1.title')}</Text>
            <br />
            {t('guide.step1.desc')}
          </Paragraph>
          <Paragraph>
            <Text strong>{t('guide.step2.title')}</Text>
            <br />
            {t('guide.step2.desc')}
          </Paragraph>
          <Paragraph>
            <Text strong>{t('guide.step3.title')}</Text>
            <br />
            {t('guide.step3.intro')}
            <br />
            - <Text strong>{t('guide.step3.m1')}</Text>
            <br />
            - <Text strong>{t('guide.step3.m2')}</Text>
            <br />
            - <Text strong>{t('guide.step3.m3')}</Text>
            <br />
            - <Text strong>{t('guide.step3.m4')}</Text>
          </Paragraph>
          <Paragraph>
            <Text strong>{t('guide.step4.title')}</Text>
            <br />
            {t('guide.step4.desc')}
          </Paragraph>

          <Divider />

          <Title level={5}>{t('guide.categories.title')}</Title>
          <Row gutter={[8, 8]}>
            {categoryList.map(({ cat, color }) => (
              <Col span={12} key={cat}>
                <Tag color={color}>{t('cat.' + cat)}</Tag>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {t('guide.cat.desc.' + cat)}
                </Text>
              </Col>
            ))}
          </Row>

          <Divider />

          <Title level={5}>{t('guide.notes.title')}</Title>
          <Paragraph>
            <ul style={{ paddingLeft: 20, lineHeight: 2 }}>
              {noteKeys.map((key) => (
                <li key={key}>{t(key)}</li>
              ))}
            </ul>
          </Paragraph>

          <Divider />

          <Paragraph style={{ textAlign: 'center', color: '#999', fontSize: 12 }}>
            {t('guide.footer')}
          </Paragraph>
        </Typography>
      </Modal>
    </>
  );
};

export default UseGuide;
