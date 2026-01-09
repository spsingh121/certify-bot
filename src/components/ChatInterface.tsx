import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CertificateData, ChatMessage as ChatMessageType, ConversationStep, FormField } from '@/types/certificate';
import { generateCertificateId, generateCertificatePDF, downloadPDF } from '@/utils/certificateGenerator';
import ChatMessage from './ChatMessage';
import FormInput from './FormInput';
import CertificatePreview from './CertificatePreview';
import TypingIndicator from './TypingIndicator';
import { Button } from '@/components/ui/button';
import { Download, RefreshCw, FileText, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const CONVERSATION_FLOW: Record<ConversationStep, { message: string; field?: FormField; nextStep: ConversationStep }> = {
  welcome: {
    message: "Hello! 👋 I'm here to help you generate an Internship Completion Certificate.\n\nLet's get started! I'll need a few details from you.",
    nextStep: 'internName',
  },
  internName: {
    message: "First, what is the full name of the intern?",
    field: {
      name: 'internName',
      label: 'Intern Full Name',
      type: 'text',
      placeholder: 'e.g., John Michael Smith',
      validation: (value) => value.length < 2 ? 'Name must be at least 2 characters' : null,
    },
    nextStep: 'internshipDomain',
  },
  internshipDomain: {
    message: "Great! What was the internship domain or role?",
    field: {
      name: 'internshipDomain',
      label: 'Internship Domain / Role',
      type: 'text',
      placeholder: 'e.g., Software Development, Marketing, Data Science',
    },
    nextStep: 'organizationName',
  },
  organizationName: {
    message: "Which organization issued this internship?",
    field: {
      name: 'organizationName',
      label: 'Organization Name',
      type: 'text',
      placeholder: 'e.g., Tech Solutions Inc.',
    },
    nextStep: 'startDate',
  },
  startDate: {
    message: "When did the internship start?",
    field: {
      name: 'startDate',
      label: 'Start Date',
      type: 'date',
      placeholder: 'Select start date',
    },
    nextStep: 'endDate',
  },
  endDate: {
    message: "And when did it end?",
    field: {
      name: 'endDate',
      label: 'End Date',
      type: 'date',
      placeholder: 'Select end date',
      validation: (value) => {
        const today = new Date();
        const endDate = new Date(value);
        return endDate > today ? 'End date cannot be in the future' : null;
      },
    },
    nextStep: 'signatoryName',
  },
  signatoryName: {
    message: "Who is the authorized signatory for this certificate?",
    field: {
      name: 'signatoryName',
      label: 'Signatory Name',
      type: 'text',
      placeholder: 'e.g., Dr. Jane Wilson',
    },
    nextStep: 'signatoryDesignation',
  },
  signatoryDesignation: {
    message: "What is their designation?",
    field: {
      name: 'signatoryDesignation',
      label: 'Signatory Designation',
      type: 'text',
      placeholder: 'e.g., HR Director, CEO, Program Manager',
    },
    nextStep: 'review',
  },
  review: {
    message: "Perfect! I have all the information. Please review the certificate preview and click 'Generate Certificate' when ready.",
    nextStep: 'complete',
  },
  complete: {
    message: "🎉 Your certificate has been generated successfully! Click the download button to save it.",
    nextStep: 'complete',
  },
};

const ChatInterface = () => {
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: '1',
      type: 'bot',
      content: CONVERSATION_FLOW.welcome.message,
      timestamp: new Date(),
    },
    {
      id: '2',
      type: 'bot',
      content: CONVERSATION_FLOW.internName.message,
      timestamp: new Date(),
    },
  ]);
  const [currentStep, setCurrentStep] = useState<ConversationStep>('internName');
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [certificateGenerated, setCertificateGenerated] = useState(false);
  const [certificateBlob, setCertificateBlob] = useState<Blob | null>(null);
  const [certificateData, setCertificateData] = useState<CertificateData>({
    internName: '',
    internshipDomain: '',
    organizationName: '',
    startDate: '',
    endDate: '',
    issueDate: new Date().toISOString().split('T')[0],
    certificateId: generateCertificateId(),
    signatoryName: '',
    signatoryDesignation: '',
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addBotMessage = (content: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: 'bot',
        content,
        timestamp: new Date(),
      }]);
      setIsTyping(false);
    }, 600);
  };

  const addUserMessage = (content: string) => {
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      type: 'user',
      content,
      timestamp: new Date(),
    }]);
  };

  const handleFormSubmit = (value: string) => {
    const stepConfig = CONVERSATION_FLOW[currentStep];
    if (!stepConfig.field) return;

    // Add user message
    addUserMessage(value);

    // Update certificate data
    setCertificateData(prev => ({
      ...prev,
      [stepConfig.field!.name]: value,
    }));

    // Move to next step
    const nextStep = stepConfig.nextStep;
    setCurrentStep(nextStep);

    // Add next bot message
    setTimeout(() => {
      addBotMessage(CONVERSATION_FLOW[nextStep].message);
    }, 300);
  };

  const handleGenerateCertificate = async () => {
    setIsGenerating(true);
    try {
      const blob = await generateCertificatePDF(certificateData);
      setCertificateBlob(blob);
      setCertificateGenerated(true);
      setCurrentStep('complete');
      addBotMessage(CONVERSATION_FLOW.complete.message);
      toast({
        title: "Certificate Generated!",
        description: "Your internship certificate is ready for download.",
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "There was an error generating the certificate. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (certificateBlob) {
      const filename = `${certificateData.internName.replace(/\s+/g, '_')}_Certificate.pdf`;
      downloadPDF(certificateBlob, filename);
      toast({
        title: "Downloaded!",
        description: `Certificate saved as ${filename}`,
      });
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: Date.now().toString() + '1',
        type: 'bot',
        content: CONVERSATION_FLOW.welcome.message,
        timestamp: new Date(),
      },
      {
        id: Date.now().toString() + '2',
        type: 'bot',
        content: CONVERSATION_FLOW.internName.message,
        timestamp: new Date(),
      },
    ]);
    setCurrentStep('internName');
    setCertificateGenerated(false);
    setCertificateBlob(null);
    setIsTyping(false);
    setCertificateData({
      internName: '',
      internshipDomain: '',
      organizationName: '',
      startDate: '',
      endDate: '',
      issueDate: new Date().toISOString().split('T')[0],
      certificateId: generateCertificateId(),
      signatoryName: '',
      signatoryDesignation: '',
    });
  };

  const currentField = CONVERSATION_FLOW[currentStep]?.field;
  const showPreview = currentStep === 'review' || currentStep === 'complete';

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-[600px] h-[calc(100vh-8rem)] max-w-7xl mx-auto">
      {/* Chat Panel */}
      <div className="flex-1 flex flex-col bg-card rounded-2xl shadow-elevated overflow-hidden border border-border">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-primary">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-foreground/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h2 className="font-semibold text-primary-foreground">Certificate Generator</h2>
              <p className="text-xs text-primary-foreground/70">AI-Powered Assistant</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-primary-foreground hover:bg-primary-foreground/10"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Start Over
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-chat-bg">
          <AnimatePresence>
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
          </AnimatePresence>
          
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-card">
                <FileText className="w-4 h-4 text-primary-foreground" />
              </div>
              <TypingIndicator />
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-border bg-card">
          {currentField && !showPreview && !isTyping && (
            <FormInput
              field={currentField}
              onSubmit={handleFormSubmit}
              disabled={isTyping}
            />
          )}
          
          {showPreview && !certificateGenerated && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <Button
                onClick={handleGenerateCertificate}
                disabled={isGenerating}
                className="flex-1 h-12 bg-primary hover:bg-primary/90 transition-opacity"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Generate Certificate
                  </>
                )}
              </Button>
            </motion.div>
          )}
          
          {certificateGenerated && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-3"
            >
              <Button
                onClick={handleDownload}
                className="flex-1 h-12 bg-accent hover:bg-accent/90 text-accent-foreground"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                className="h-12"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                New Certificate
              </Button>
            </motion.div>
          )}
          
          {!currentField && !showPreview && !isTyping && (
            <div className="text-center text-muted-foreground text-sm py-2">
              Loading...
            </div>
          )}
        </div>
      </div>

      {/* Preview Panel */}
      <AnimatePresence>
        {(showPreview || certificateData.internName) && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="lg:w-[450px] flex flex-col"
          >
            <div className="bg-card rounded-2xl shadow-elevated overflow-hidden border border-border p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h3 className="font-semibold text-foreground">Certificate Preview</h3>
              </div>
              <CertificatePreview data={certificateData} />
              
              {certificateGenerated && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20"
                >
                  <p className="text-sm text-accent font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Certificate ready for download
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    ID: {certificateData.certificateId}
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatInterface;
